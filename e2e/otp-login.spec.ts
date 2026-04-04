import { test, expect } from '@playwright/test'
import { ensureTenant, registerUserViaAPI, uniqueEmail } from './helpers'

let testEmail: string

test.beforeAll(async () => {
  await ensureTenant()
  testEmail = uniqueEmail('otp')
  await registerUserViaAPI(testEmail, 'testpass123', 'OTP User')
})

test.describe('OTP Login Page', () => {
  test('shows email input as step 1', async ({ page }) => {
    await page.goto('/otp-login')
    await expect(page.locator('h1')).toContainText('OTP Login')
    await expect(page.locator('#email')).toBeVisible()
    await expect(page.locator('button[type="submit"]')).toContainText('Send OTP')
  })

  test('submitting email transitions to code input (step 2)', async ({ page }) => {
    await page.goto('/otp-login')
    await page.fill('#email', testEmail)
    await page.click('button[type="submit"]')

    // Should transition to step 2 with code input
    await expect(page.locator('#code')).toBeVisible({ timeout: 10000 })
    await expect(page.locator('text=6-digit code')).toBeVisible()
  })

  test('shows email address in step 2 message', async ({ page }) => {
    await page.goto('/otp-login')
    await page.fill('#email', testEmail)
    await page.click('button[type="submit"]')

    await expect(page.locator('#code')).toBeVisible({ timeout: 10000 })
    await expect(page.locator(`text=${testEmail}`)).toBeVisible()
  })

  test('invalid OTP code shows error', async ({ page }) => {
    await page.goto('/otp-login')
    await page.fill('#email', testEmail)
    await page.click('button[type="submit"]')

    await expect(page.locator('#code')).toBeVisible({ timeout: 10000 })
    await page.fill('#code', '000000')
    await page.click('button[type="submit"]')

    await expect(page.locator('.error-message')).toBeVisible({ timeout: 5000 })
  })

  test('Back button returns to email step', async ({ page }) => {
    await page.goto('/otp-login')
    await page.fill('#email', testEmail)
    await page.click('button[type="submit"]')

    await expect(page.locator('#code')).toBeVisible({ timeout: 10000 })

    // Click "Back" button
    await page.click('text=Back')
    await expect(page.locator('#email')).toBeVisible()
    await expect(page.locator('#code')).not.toBeVisible()
  })

  test('"Back to Login" link works', async ({ page }) => {
    await page.goto('/otp-login')
    await page.click('text=Back to Login')
    await expect(page).toHaveURL('/login')
  })

  test('Send OTP shows loading state', async ({ page }) => {
    await page.goto('/otp-login')
    await page.fill('#email', testEmail)
    await page.click('button[type="submit"]')

    await expect(page.locator('button[type="submit"]')).toContainText('Sending...')
  })
})
