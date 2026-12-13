import { test, expect } from '@playwright/test'

test.use({ storageState: 'auth.json' })

test.setTimeout(90000)
test('user can send a message and get a reply', async ({ page }) => {
  await page.goto('http://localhost:5173')
  await page.getByRole('button', { name: 'New Chat' }).click()
  await page.getByPlaceholder('Ask Anything...').fill('Reply with only the word PINEAPPLE')
  await page.getByRole('button', { name: 'Send' }).click()
  await expect(page.getByText(/^pineapple\.?$/i)).toBeVisible({ timeout: 60000 })
})