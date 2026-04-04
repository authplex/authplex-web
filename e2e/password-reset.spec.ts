import { test, expect } from '@playwright/test'
import { ensureTenant, registerUserViaAPI, uniqueEmail } from './helpers'

let testEmail: string

test.beforeAll(async () => {
  await ensureTenant()
  testEmail = uniqueEmail('reset')
  await registerUserViaAPI(testEmail, 'oldpassword123', 'Reset User')
})

test.describe('Password Reset Page', () => {
  test('shows email input as step 1', async ({ page }) => {
    await page.goto('/forgot-password')
    await expect(page.locator('h1')).toContainText('Reset Password')
    await expect(page.locator('#email')).toBeVisible()
    await expect(page.locator('button[type="submit"]')).toContainText('Send Reset Code')
  })

  test('submitting email transitions to code + new password form (step 2)', async ({ page }) => {
    await page.goto('/forgot-password')
    await page.fill('#email', testEmail)
    await page.click('button[type="submit"]')

    await expect(page.locator('#code')).toBeVisible({ timeout: 10000 })
    await expect(page.locator('#newPassword')).toBeVisible()
    await expect(page.locator('#confirmPassword')).toBeVisible()
    await expect(page.locator(`text=${testEmail}`)).toBeVisible()
  })

  test('reset with invalid code shows error', async ({ page }) => {
    await page.goto('/forgot-password')
    await page.fill('#email', testEmail)
    await page.click('button[type="submit"]')

    await expect(page.locator('#code')).toBeVisible({ timeout: 10000 })
    await page.fill('#code', '000000')
    await page.fill('#newPassword', 'newpassword456')
    await page.fill('#confirmPassword', 'newpassword456')
    await page.click('button[type="submit"]')

    await expect(page.locator('.error-message')).toBeVisible({ timeout: 5000 })
  })

  test('mismatched passwords shows client-side error', async ({ page }) => {
    await page.goto('/forgot-password')
    await page.fill('#email', testEmail)
    await page.click('button[type="submit"]')

    await expect(page.locator('#code')).toBeVisible({ timeout: 10000 })
    await page.fill('#code', '123456')
    await page.fill('#newPassword', 'newpassword456')
    await page.fill('#confirmPassword', 'different789')
    await page.click('button[type="submit"]')

    await expect(page.locator('.error-message')).toContainText('Passwords do not match')
  })

  test('short password is blocked by form validation', async ({ page }) => {
    await page.goto('/forgot-password')
    await page.fill('#email', testEmail)
    await page.click('button[type="submit"]')

    await expect(page.locator('#code')).toBeVisible({ timeout: 10000 })
    await page.fill('#code', '123456')
    await page.fill('#newPassword', 'short')
    await page.fill('#confirmPassword', 'short')
    await page.click('button[type="submit"]')

    // HTML5 minLength prevents submission — no success or error from server
    await expect(page.locator('.success-message')).not.toBeVisible()
    await expect(page.locator('#code')).toBeVisible()
  })

  test('Back button returns to email step', async ({ page }) => {
    await page.goto('/forgot-password')
    await page.fill('#email', testEmail)
    await page.click('button[type="submit"]')

    await expect(page.locator('#code')).toBeVisible({ timeout: 10000 })
    await page.click('text=Back')
    await expect(page.locator('#email')).toBeVisible()
    await expect(page.locator('#code')).not.toBeVisible()
  })

  test('"Back to Login" link works', async ({ page }) => {
    await page.goto('/forgot-password')
    await page.click('text=Back to Login')
    await expect(page).toHaveURL('/login')
  })

  test('Send Reset Code shows loading state', async ({ page }) => {
    await page.goto('/forgot-password')
    await page.fill('#email', testEmail)
    await page.click('button[type="submit"]')

    await expect(page.locator('button[type="submit"]')).toContainText('Sending...')
  })
})
