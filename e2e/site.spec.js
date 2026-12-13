import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
})

test('has no WCAG 2.1 A/AA violations that axe can detect', async ({ page }) => {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  expect(violations.map((v) => `${v.id}: ${v.nodes.length} node(s)`)).toEqual([])
})

test('skip link moves focus to the main content', async ({ page }) => {
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#main$/)
})

test('project filter shows only matching projects', async ({ page }) => {
  await page.getByRole('button', { name: 'Mobile', exact: true }).click()
  await expect(page.getByText('My Fit', { exact: true }).first()).toBeVisible()
  await expect(page.getByText('Order-to-Audit', { exact: true })).toHaveCount(0)
})

test('contact links point at the real profiles', async ({ page }) => {
  await expect(page.locator('a[href="https://github.com/hariharan1731"]').first()).toBeAttached()
  await expect(page.locator('a[href="https://linkedin.com/in/hariharan17128"]').first()).toBeAttached()
})
