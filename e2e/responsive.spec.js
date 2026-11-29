import { test, expect } from '@playwright/test'

const viewports = [
  { name: 'mobile narrow', width: 320, height: 720 },
  { name: 'mobile', width: 375, height: 667 },
  { name: 'tablette', width: 768, height: 1024 },
  { name: 'desktop narrow', width: 1024, height: 900 },
  { name: 'desktop', width: 1440, height: 900 },
]

const pages = ['/', '/catalogue', '/livres/3', '/favoris']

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

test('le menu burger est utilisable sur mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 })
  await page.goto('/')
  const menuButton = page.getByRole('button', { name: 'Menu' })
  const navigation = page.getByRole('navigation', { name: 'Navigation principale' })
  await expect(menuButton).toBeVisible()
  await expect(navigation).toBeHidden()
  await menuButton.click()
  await expect(navigation).toBeVisible()
})

test('la modale de reservation capture puis restitue le focus', async ({ page }) => {
  await page.goto('/livres/3')
  const reserveButton = page.getByRole('button', { name: 'Réserver', exact: true })
  await expect(reserveButton).toBeEnabled()
  await reserveButton.click()

  const dialog = page.getByRole('dialog', { name: 'Réserver ce livre' })
  await expect(dialog).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(reserveButton).toBeFocused()
})
