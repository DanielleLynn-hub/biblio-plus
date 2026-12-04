// Génère docs/guide-plateforme.pdf à partir de docs/guide-plateforme.md.
// Convertisseur Markdown volontairement minimal (titres, paragraphes, listes, cases à cocher, tableaux,
// blocs de code, citations, gras, italique, code en ligne, liens) puis impression PDF avec Chromium
// (Playwright, déjà installé pour les tests). Usage : npm run docs:pdf
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'

const root = new URL('../', import.meta.url)
const source = fileURLToPath(new URL('docs/guide-plateforme.md', root))
const target = fileURLToPath(new URL('docs/guide-plateforme.pdf', root))

const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function inline(text) {
  const codes = []
  let html = escapeHtml(text).replace(/`([^`]+)`/g, (_, code) => `\u0000${codes.push(code) - 1}\u0000`)
  html = html
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
    .replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2">$2</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\w)/g, '$1<em>$2</em>')
  return html.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[i]}</code>`)
}

function markdownToHtml(markdown) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  const out = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (line.startsWith('```')) {
      const lang = line.slice(3).trim()
      const code = []
      for (i += 1; i < lines.length && !lines[i].startsWith('```'); i += 1) code.push(lines[i])
      i += 1
      out.push(`<pre data-lang="${lang}"><code>${escapeHtml(code.join('\n'))}</code></pre>`)
      continue
    }
    const heading = line.match(/^(#{1,4})\s+(.*)$/)
    if (heading) {
      const level = heading[1].length
      const pageBreak = level === 2 && /^\d/.test(heading[2]) ? ' class="chapter"' : '' // un chapitre numéroté = nouvelle page
      out.push(`<h${level}${pageBreak}>${inline(heading[2])}</h${level}>`)
      i += 1
      continue
    }
    if (/^---+$/.test(line.trim())) { i += 1; continue }
    if (line.startsWith('|')) {
      const rows = []
      for (; i < lines.length && lines[i].startsWith('|'); i += 1) rows.push(lines[i])
      const cells = (row) => row.trim().replace(/^\||\|$/g, '').split('|').map((cell) => cell.trim())
      const [head, , ...body] = rows
      out.push('<table><thead><tr>' + cells(head).map((c) => `<th>${inline(c)}</th>`).join('') + '</tr></thead><tbody>'
        + body.map((row) => '<tr>' + cells(row).map((c) => `<td>${inline(c)}</td>`).join('') + '</tr>').join('')
        + '</tbody></table>')
      continue
    }
    if (/^\s*(-|\d+\.)\s+/.test(line)) {
      const ordered = /^\s*\d+\./.test(line)
      const items = []
      while (i < lines.length && (/^\s*(-|\d+\.)\s+/.test(lines[i]) || /^\s{2,}\S/.test(lines[i]))) {
        if (/^\s*(-|\d+\.)\s+/.test(lines[i])) items.push(lines[i].replace(/^\s*(-|\d+\.)\s+/, ''))
        else items[items.length - 1] += ' ' + lines[i].trim()
        i += 1
      }
      const tag = ordered ? 'ol' : 'ul'
      out.push(`<${tag}>` + items.map((item) => {
        const box = item.match(/^\[( |x)\]\s+(.*)$/)
        return box ? `<li class="task">☐ ${inline(box[2])}</li>` : `<li>${inline(item)}</li>`
      }).join('') + `</${tag}>`)
      continue
    }
    if (line.startsWith('>')) {
      const quote = []
      for (; i < lines.length && lines[i].startsWith('>'); i += 1) quote.push(lines[i].replace(/^>\s?/, ''))
      out.push(`<blockquote>${inline(quote.join(' '))}</blockquote>`)
      continue
    }
    if (!line.trim()) { i += 1; continue }
    const paragraph = []
    while (i < lines.length && lines[i].trim() && !/^(#|```|\||>|\s*(-|\d+\.)\s)/.test(lines[i])) {
      paragraph.push(lines[i].trim())
      i += 1
    }
    const text = paragraph.join(' ')
    out.push(text.startsWith('Résultat attendu')
      ? `<p class="expected">${inline(text).replace('Résultat attendu :', '<strong>Résultat attendu :</strong>')}</p>`
      : `<p>${inline(text)}</p>`)
  }
  return out.join('\n')
}

const css = `
  @page { size: A4; margin: 22mm 18mm 20mm; }
  * { box-sizing: border-box; }
  body { margin: 0; color: #242a26; font: 10.5pt/1.55 "Segoe UI", Calibri, Arial, sans-serif; }
  h1 { margin: 0 0 6pt; padding-bottom: 6pt; border-bottom: 2.5pt solid #3aa676; color: #1f3b33;
    font: 700 24pt/1.2 Georgia, "Times New Roman", serif; }
  h2 { margin: 0 0 8pt; padding-bottom: 4pt; border-bottom: 1.5pt solid #3aa676; color: #1f3b33;
    font: 700 17pt/1.25 Georgia, "Times New Roman", serif; }
  h2.chapter { break-before: page; }
  h3 { margin: 14pt 0 6pt; color: #2f7d5c; font-size: 12.5pt; break-after: avoid; }
  h4 { margin: 10pt 0 4pt; color: #1f3b33; font-size: 11pt; break-after: avoid; }
  p { margin: 0 0 7pt; }
  a { color: #2f7d5c; text-decoration: none; }
  strong { color: #1b2a24; }
  code { padding: 0 2pt; border-radius: 2pt; background: #eef3ef; color: #2f6e52;
    font: 9pt Consolas, "Cascadia Mono", monospace; }
  pre { margin: 6pt 0 10pt; padding: 8pt 10pt; border-left: 3pt solid #3aa676; background: #f4f6f4;
    white-space: pre-wrap; word-break: break-word; break-inside: avoid; }
  pre code { padding: 0; background: none; color: #263238; font-size: 8.4pt; line-height: 1.45; }
  table { width: 100%; margin: 6pt 0 12pt; border-collapse: collapse; font-size: 9.3pt; break-inside: auto; }
  th { padding: 5pt 6pt; background: #34495e; color: #fff; text-align: left; font-weight: 600; }
  td { padding: 5pt 6pt; border-bottom: 0.75pt solid #dfe3e0; vertical-align: top; }
  tr { break-inside: avoid; }
  tbody tr:nth-child(even) td { background: #f6f8f7; }
  ul, ol { margin: 0 0 8pt; padding-left: 16pt; }
  li { margin-bottom: 3pt; }
  li.task { list-style: none; margin-left: -12pt; }
  blockquote { margin: 6pt 0 12pt; padding: 7pt 10pt; border-left: 3pt solid #d28a4b; background: #fbf4ec;
    color: #4a3a2a; font-size: 9.8pt; break-inside: avoid; }
  p.expected { margin: 2pt 0 10pt 12pt; color: #3d4a44; font-style: italic; }
  p.expected strong { color: #2f7d5c; font-style: normal; }
`

const markdown = await readFile(source, 'utf8')
const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Guide de la plateforme Biblio+</title>
  <style>${css}</style></head><body>${markdownToHtml(markdown)}</body></html>`

const browser = await chromium.launch({ channel: 'chromium' })
try {
  const page = await browser.newPage()
  await page.setContent(html, { waitUntil: 'load' })
  await page.pdf({
    path: target,
    format: 'A4',
    printBackground: true,
    displayHeaderFooter: true,
    margin: { top: '22mm', bottom: '20mm', left: '18mm', right: '18mm' },
    headerTemplate: `<div style="width:100%;margin:0 18mm;padding-bottom:3px;border-bottom:0.5px solid #ccc;
      color:#777;font:8px 'Segoe UI',Arial,sans-serif;text-align:right">Biblio+ · Guide de la plateforme · Vue.js</div>`,
    footerTemplate: `<div style="width:100%;color:#777;font:8px 'Segoe UI',Arial,sans-serif;text-align:center">
      Page <span class="pageNumber"></span> sur <span class="totalPages"></span></div>`,
  })
  console.log('PDF généré :', target)
} finally {
  await browser.close()
}
