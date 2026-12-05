import { test, expect } from '@playwright/test'

const viewports = [
  { name: 'mobile narrow', width: 320, height: 720 },
  { name: 'mobile', width: 375, height: 667 },
  { name: 'tablette', width: 768, height: 1024 },
  { name: 'desktop narrow', width: 1024, height: 900 },
  { name: 'desktop', width: 1440, height: 900 },
]

const pages = ['/', '/catalogue', '/livres/3', '/lire/3', '/ma-bibliotheque', '/favoris', '/contact', '/droits-et-sources']

for (const viewport of viewports) {
  for (const path of pages) {
    test(`${path} sans debordement horizontal - ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height })
      await page.goto(path)
      await expect(page.locator('h1').first()).toBeVisible()
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      )
      expect(overflow).toBe(false)
    })
  }
}

test('le menu mobile est aligné avec la marque et se ferme après navigation', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 })
  await page.goto('/')
  const menuButton = page.getByRole('button', { name: 'Menu' })
  const navigation = page.getByRole('navigation', { name: 'Navigation principale' })
  const header = page.locator('.app-header')
  const actions = page.locator('.app-header__actions')

  await expect(menuButton).toBeVisible()
  await expect(navigation).toBeHidden()
  const headerBox = await header.boundingBox()
  const actionsBox = await actions.boundingBox()
  expect(actionsBox.x + actionsBox.width).toBeGreaterThan(headerBox.x + headerBox.width - 40)

  await menuButton.click()
  await expect(navigation).toBeVisible()
  await navigation.getByRole('link', { name: 'Catalogue', exact: true }).click()
  await expect(navigation).toBeHidden()
  await expect(menuButton).toHaveAttribute('aria-expanded', 'false')
})

for (const width of [900, 1440]) {
  test(`chaque lien de la navigation ouvre sa page - ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    const navigation = page.getByRole('navigation', { name: 'Navigation principale' })
    await expect(navigation).toBeVisible()
    const targets = [
      ['Catalogue', '/catalogue', /Catalogue/],
      ['Ma bibliothèque', '/ma-bibliotheque', /Ma bibliothèque/],
      ['Favoris', '/favoris', /Mes favoris/],
      ['Accueil', '/', /prochaine lecture/],
    ]
    for (const [label, path, heading] of targets) {
      await navigation.getByRole('link', { name: new RegExp('^' + label) }).click()
      await expect(page).toHaveURL(new RegExp(path.replace('/', '\\/') + '$'))
      await expect(page.locator('h1').first()).toContainText(heading)
      await expect(navigation.getByRole('link', { name: new RegExp('^' + label) })).toHaveAttribute('aria-current', 'page')
    }
  })
}

test('la palette historique se combine avec le thème sombre et reste mémorisée', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')

  await expect(page.locator('html')).toHaveAttribute('data-palette', 'forest')
  await page.getByRole('button', { name: 'Choisir la palette de couleurs' }).click()
  await page.getByRole('button', { name: 'Rose', exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('data-palette', 'rose')
  await expect.poll(() => page.evaluate(() => localStorage.getItem('biblio-plus:palette')))
    .toBe('rose')

  await page.getByRole('button', { name: 'Thème sombre' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.locator('html')).toHaveAttribute('data-palette', 'rose')
})

test('les couvertures sont chargées, entières et lisibles sur mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/catalogue')
  const cover = page.locator('.book-card__cover').first()

  await expect.poll(() => cover.evaluate((image) => image.complete && image.naturalWidth > 0))
    .toBe(true)
  const dimensions = await cover.evaluate((image) => {
    const rect = image.getBoundingClientRect()
    return {
      width: rect.width,
      height: rect.height,
      objectFit: getComputedStyle(image).objectFit,
    }
  })

  expect(dimensions.width).toBeGreaterThanOrEqual(120) // deux colonnes sur mobile, comme en librairie
  expect(dimensions.height).toBeGreaterThanOrEqual(180)
  expect(dimensions.objectFit).toBe('contain')
})

test('le contrôle de pause reste visible et dans le carrousel sur petit écran', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto('/')
  const carousel = page.locator('.carousel')
  const pauseButton = page.getByRole('button', { name: 'Mettre en pause le défilement automatique' })
  await expect(pauseButton).toBeVisible()

  const carouselBox = await carousel.boundingBox()
  const buttonBox = await pauseButton.boundingBox()
  expect(buttonBox.height).toBeGreaterThanOrEqual(44)
  expect(buttonBox.x).toBeGreaterThanOrEqual(carouselBox.x)
  expect(buttonBox.x + buttonBox.width).toBeLessThanOrEqual(carouselBox.x + carouselBox.width)
})

test('la modale de reservation capture puis restitue le focus', async ({ page }) => {
  await page.goto('/livres/3')
  const reserveButton = page.getByRole('button', { name: 'Demander un retrait', exact: true })
  await expect(reserveButton).toBeEnabled()
  await reserveButton.click()

  const dialog = page.getByRole('dialog', { name: 'Demander un retrait' })
  await expect(dialog).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(reserveButton).toBeFocused()
})

test('la demande de retrait ne collecte aucune coordonnée personnelle', async ({ page }) => {
  await page.goto('/livres/3')
  await page.getByRole('button', { name: 'Demander un retrait', exact: true }).click()

  await expect(page.getByText(/Choisissez le jour où vous souhaitez retirer/)).toBeVisible()
  await expect(page.getByLabel('Nom')).toHaveCount(0)
  await expect(page.getByLabel('Adresse e-mail')).toHaveCount(0)
  await page.getByLabel('Date de retrait').fill('2099-01-15')
  await page.getByRole('button', { name: 'Enregistrer la demande' }).click()

  await expect(page.locator('.book__confirmation')).toContainText('Demande de retrait enregistrée')
  const savedRequests = await page.evaluate(() => JSON.parse(localStorage.getItem('biblio:reservations')))
  expect(savedRequests).toHaveLength(1)
  expect(savedRequests[0]).toMatchObject({ bookId: 3, pickupDate: '2099-01-15' })
  expect(savedRequests[0]).not.toHaveProperty('name')
  expect(savedRequests[0]).not.toHaveProperty('email')
})

test('la fiche propose un guide original et le lecteur charge le chapitre légal avec sa source', async ({ page }) => {
  await page.route(/^https:\/\/fr\.wikisource\.org\/w\/api\.php/, async (route) => {
    const requestUrl = new URL(route.request().url())
    const pageName = requestUrl.searchParams.get('page')
    const html = pageName === 'Les Misérables'
      ? '<div class="mw-parser-output"><a href="/wiki/Les_Mis%C3%A9rables/Tome_1/Livre_2/06">VI : Jean Valjean</a><script>window.injected = true</script></div>'
      : '<div class="mw-parser-output"><h2>Chapitre VI : Jean Valjean</h2><p>Un passage public à lire.<script>window.injected = true</script></p></div>'
    await route.fulfill({ json: { parse: { text: { '*': html } } } })
  })

  await page.goto('/livres/3')
  await expect(page.getByRole('heading', { name: 'Les Misérables', level: 1 })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Pourquoi le lire ?' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Premières lignes' })).toBeVisible()
  await page.getByRole('link', { name: 'Découvrir la lecture' }).click()
  await page.getByRole('button', { name: 'Commencer la lecture' }).click()
  await expect(page.getByRole('heading', { name: 'VI : Jean Valjean' })).toBeVisible()
  await expect(page.getByText('Un passage public à lire.', { exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Consulter l’édition source sur Wikisource' })).toHaveAttribute(
    'href', 'https://fr.wikisource.org/wiki/Les_Mis%C3%A9rables',
  )
  expect(await page.evaluate(() => window.injected)).toBeUndefined()
})

test('le lecteur extrait les parties et chapitres de Germinal sans interpréter le HTML distant', async ({ page }) => {
  await page.route(/^https:\/\/fr\.wikisource\.org\/w\/api\.php/, (route) => route.fulfill({
    json: {
      parse: {
        text: {
          '*': '<div class="mw-parser-output"><h2>Première partie</h2><h3>I</h3><p>Une phrase de lecture.<script>window.injected = true</script></p><h3>II</h3><p>La suite du chapitre.</p></div>',
        },
      },
    },
  }))
  await page.goto('/lire/2')
  await page.getByRole('button', { name: 'Commencer la lecture' }).click()

  await expect(page.getByRole('heading', { name: 'Chapitre I' })).toBeVisible()
  await expect(page.getByText('Une phrase de lecture.', { exact: true })).toBeVisible()
  await expect(page.locator('.reader__chapter-count')).toHaveText('2')
  await page.getByRole('button', { name: /Chapitre suivant/ }).click()
  await expect(page.getByRole('heading', { name: 'Chapitre II' })).toBeVisible()
  const progress = await page.evaluate(() => JSON.parse(localStorage.getItem('biblio:reading-progress')))
  expect(progress).toMatchObject({ bookId: 2, sourcePage: 'work-2' })
  // La progression alimente « Ma bibliothèque » : le livre est « En cours »
  const library = await page.evaluate(() => JSON.parse(localStorage.getItem('biblio:library')))
  expect(library.entries['2']).toMatchObject({ status: 'reading', progress: 50 })
  await page.getByRole('button', { name: /Chapitre précédent/ }).click()
  await expect(page.getByRole('heading', { name: 'Chapitre I' })).toBeVisible()
  expect(await page.evaluate(() => window.injected)).toBeUndefined()
})

test('chaque livre du catalogue ouvre une fiche et des sources de lecture', async ({ page }) => {
  const response = await page.request.get('/data/books.json')
  const books = await response.json()

  for (const book of books) {
    await page.goto(`/livres/${book.id}`)
    await expect(page.getByRole('heading', { name: book.title, level: 1 })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Découvrir la lecture' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Pourquoi le lire ?' })).toBeVisible()
    const previewDetails = page.locator('.book__official-preview')
    if ([2, 3].includes(book.id)) {
      await expect(previewDetails).toHaveCount(0)
      continue
    }
    await previewDetails.locator('summary').click()
    const preview = page.locator('.book-preview')
    await expect(preview).toBeVisible()
    await expect(preview.getByRole('link', { name: 'Google Livres' })).toHaveAttribute(
      'href',
      new RegExp(encodeURIComponent(book.title)),
    )
  }
})

test('le catalogue trie, filtre et conserve les critères dans l’URL', async ({ page }) => {
  await page.goto('/catalogue')
  await page.getByLabel('Trier par').selectOption('year-desc')
  await expect(page).toHaveURL(/tri=year-desc/)
  // On attend la fin de l'animation de la liste (les cartes sortantes restent un instant dans le DOM)
  await expect.poll(async () => {
    const years = (await page.locator('.book-card__meta').allTextContents())
      .map((text) => Number(text.match(/\d{4}/)[0]))
    return years.length === 12 && years.every((year, i) => i === 0 || years[i - 1] >= year)
  }).toBe(true)

  await page.getByRole('button', { name: /^Roman/ }).click()
  await page.getByLabel('Disponibles').check({ force: true })
  await expect(page).toHaveURL(/category=Roman/)
  await expect(page).toHaveURL(/dispo=available/)
  await expect(page.locator('.book-card__status--off')).toHaveCount(0)
  await expect(page.getByRole('list', { name: 'Filtres actifs' })).toContainText('Roman')

  // Le lien est partageable : on recharge et les critères sont restaurés
  await page.reload()
  await expect(page.getByLabel('Trier par')).toHaveValue('year-desc')
  await expect(page.getByRole('button', { name: /^Roman/ })).toHaveAttribute('aria-pressed', 'true')

  await page.getByRole('button', { name: 'Tout effacer' }).click()
  await expect(page.getByRole('list', { name: 'Filtres actifs' })).toHaveCount(0)
})

test('la recherche ignore les accents et la touche Entrée de l’accueil ouvre le catalogue', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Rechercher un livre').fill('emile zola')
  await page.getByLabel('Rechercher un livre').press('Enter')
  await expect(page).toHaveURL(/\/catalogue\?q=emile/)
  await expect(page.locator('.book-card__title')).toHaveText(['Germinal'])
})

for (const width of [320, 375, 768, 1440]) {
  test(`les couvertures du catalogue sont entières à ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/catalogue')
    const covers = page.locator('.book-card__cover')
    await expect(covers.first()).toBeVisible()
    const results = await covers.evaluateAll((images) => images.map((image) => {
      const frame = image.closest('.book-card__art').getBoundingClientRect()
      const box = image.getBoundingClientRect()
      return box.top >= frame.top && box.bottom <= frame.bottom + 0.5
        && box.left >= frame.left && box.right <= frame.right + 0.5
        && getComputedStyle(image).objectFit === 'contain'
    }))
    expect(results.every(Boolean)).toBe(true)
  })
}

for (const width of [320, 375, 768]) {
  test(`les contrôles du carrousel restent lisibles et ne se chevauchent pas à ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    const carousel = page.locator('.carousel')
    await expect(page.getByRole('button', { name: 'Mettre en pause le défilement automatique' })).toBeVisible()
    const frame = await carousel.boundingBox()
    const boxes = await carousel.locator('.carousel__controls button').evaluateAll((buttons) =>
      buttons.map((button) => {
        const rect = button.getBoundingClientRect()
        return { x: rect.x, y: rect.y, right: rect.right, bottom: rect.bottom, width: rect.width, height: rect.height,
          overflow: button.scrollWidth > button.clientWidth + 1 }
      }))
    for (const box of boxes) {
      expect(box.overflow).toBe(false)
      expect(box.x).toBeGreaterThanOrEqual(frame.x)
      expect(box.right).toBeLessThanOrEqual(frame.x + frame.width)
    }
    for (let i = 0; i < boxes.length; i += 1) {
      for (let j = i + 1; j < boxes.length; j += 1) {
        const a = boxes[i]
        const b = boxes[j]
        const overlap = a.x < b.right - 0.5 && b.x < a.right - 0.5 && a.y < b.bottom - 0.5 && b.y < a.bottom - 0.5
        expect(overlap).toBe(false)
      }
    }
  })
}

test('on note un livre, on publie un avis et on le retrouve dans Ma bibliothèque', async ({ page }) => {
  await page.goto('/livres/4')
  await page.getByRole('button', { name: /Notez ce livre/ }).click()
  await page.getByText('4 étoiles', { exact: true }).click({ force: true })
  await page.getByRole('textbox', { name: /Votre avis/ }).fill('Une écriture sèche et inoubliable.')
  await page.getByRole('button', { name: 'Publier mon avis' }).click()

  await expect(page.locator('.review-card')).toContainText('Une écriture sèche et inoubliable.')
  await expect(page.locator('.review-card').getByRole('img', { name: 'Note : 4 sur 5' })).toBeVisible()

  // L'avis survit au rechargement
  await page.reload()
  await expect(page.locator('.review-card')).toContainText('Une écriture sèche et inoubliable.')

  await page.goto('/ma-bibliotheque?etagere=avis')
  await expect(page.locator('.review-item')).toContainText('Étranger')
  await expect(page.locator('.review-item')).toContainText('Une écriture sèche et inoubliable.')
})

test('ranger un livre sur une étagère met à jour Ma bibliothèque', async ({ page }) => {
  await page.goto('/livres/9')
  const shelf = page.getByRole('group', { name: 'Ma bibliothèque' })
  await shelf.getByRole('button', { name: 'À lire' }).click()
  await expect(shelf.getByRole('button', { name: 'À lire' })).toHaveAttribute('aria-pressed', 'true')

  await page.goto('/ma-bibliotheque')
  await page.getByRole('button', { name: /^À lire/ }).click()
  await expect(page).toHaveURL(/etagere=a-lire/)
  await expect(page.locator('.book-card__title')).toHaveText([/Sapiens/])

  await page.goto('/livres/9')
  await page.getByRole('group', { name: 'Ma bibliothèque' }).getByRole('button', { name: 'Lu' }).click()
  await page.goto('/ma-bibliotheque')
  await expect(page.getByText(/sur 12 livres lus/)).toContainText('1')
})

test('le partage copie le lien de la fiche', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.addInitScript(() => { delete Navigator.prototype.share })
  await page.goto('/livres/3')
  await page.getByRole('button', { name: 'Partager' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Lien copié' })).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('/livres/3')
})

test('Favoris est une page à part, distincte de Ma bibliothèque', async ({ page }) => {
  await page.goto('/catalogue')
  await page.locator('.book-card').filter({ hasText: 'Matilda' }).getByRole('button', { name: 'Ajouter aux favoris' }).click()
  await page.goto('/favoris')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Mes favoris')
  await expect(page.locator('.favorites .book-list .book-card__title')).toHaveText(['Matilda'])
  // Ma bibliothèque ne propose plus d'étagère Favoris, et l'ancien lien y renvoie
  await page.goto('/ma-bibliotheque?etagere=favoris')
  await expect(page).toHaveURL(/\/favoris$/)
})

test('le menu Services s’ouvre, se ferme avec Échap et mène à ses pages', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/')
  const trigger = page.getByRole('button', { name: 'Services' })
  await trigger.click()
  await expect(trigger).toHaveAttribute('aria-expanded', 'true')
  const menu = page.locator('#services-menu')
  await expect(menu).toBeVisible()
  await expect(menu.getByRole('link')).toHaveCount(5)

  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()
  await expect(trigger).toBeFocused()

  await page.keyboard.press('Enter')
  await menu.getByRole('link', { name: /Infos pratiques/ }).click()
  await expect(page).toHaveURL(/\/contact$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Infos pratiques')
  await expect(menu).toBeHidden()

  await trigger.click()
  await menu.getByRole('link', { name: /Agenda/ }).click()
  await expect(page.getByRole('heading', { name: 'Bientôt à la bibliothèque' })).toBeInViewport()
})

test('le menu mobile se ferme avec Échap et rend le focus au bouton', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 })
  await page.goto('/')
  const burger = page.getByRole('button', { name: 'Menu' })
  await burger.click()
  const drawer = page.getByRole('dialog', { name: 'Menu de navigation' })
  await expect(drawer).toBeVisible()
  await expect(drawer.getByRole('link', { name: /Droits et sources/ })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(drawer).toBeHidden()
  await expect(burger).toBeFocused()

  // La barre d'onglets mène aux favoris, et « Plus » rouvre le menu complet
  const tabs = page.getByRole('navigation', { name: 'Raccourcis' })
  await tabs.getByRole('link', { name: 'Favoris' }).click()
  await expect(page).toHaveURL(/\/favoris$/)
  await tabs.getByRole('button', { name: 'Plus de services' }).click()
  await expect(drawer).toBeVisible()
})
