import { test, expect } from '@playwright/test'
import { ensureTenant, registerUserViaAPI, uniqueEmail } from './helpers'

let testEmail: string
const testPassword = 'testpass123'

test.beforeAll(async () => {
  await ensureTenant()
  testEmail = uniqueEmail('login')
  await registerUserViaAPI(testEmail, testPassword, 'Login Test User')
})

test.describe('Login Page', () => {
  test('shows login form with email and password fields', async ({ page }) => {
    await page.goto('/login')
    await expect(page.locator('h1')).toContainText('Login')
    await expect(page.locator('#email')).toBeVisible()
    await expect(page.locator('#password')).toBeVisible()
    await expect(page.locator('button[type="submit"]')).toContainText('Login')
  })

  test('successful login redirects to /dashboard', async ({ page }) => {
    await page.goto('/login')
    await page.fill('#email', testEmail)
    await page.fill('#password', testPassword)
    await page.click('button[type="submit"]')

    await expect(page).toHaveURL('/dashboard', { timeout: 10000 })
    await expect(page.locator('h1')).toContainText('Dashboard')
  })

  test('wrong password shows error message', async ({ page }) => {
    await page.goto('/login')
    await page.fill('#email', testEmail)
    await page.fill('#password', 'wrongpassword')
    await page.click('button[type="submit"]')

    await expect(page.locator('.error-message')).toBeVisible({ timeout: 5000 })
  })

  test('nonexistent email shows error', async ({ page }) => {
    await page.goto('/login')
    await page.fill('#email', 'nobody-ever@example.com')
    await page.fill('#password', 'anypassword')
    await page.click('button[type="submit"]')

    await expect(page.locator('.error-message')).toBeVisible({ timeout: 5000 })
  })

  test('submit button shows loading state', async ({ page }) => {
    await page.goto('/login')
    await page.fill('#email', testEmail)
    await page.fill('#password', testPassword)
    await page.click('button[type="submit"]')

    await expect(page.locator('button[type="submit"]')).toContainText('Logging in...')
  })

  test('"Forgot password?" link navigates to /forgot-password', async ({ page }) => {
    await page.goto('/login')
    await page.click('text=Forgot password?')
    await expect(page).toHaveURL('/forgot-password')
  })

  test('"Login with OTP" link navigates to /otp-login', async ({ page }) => {
    await page.goto('/login')
    await page.click('text=Login with OTP')
    await expect(page).toHaveURL('/otp-login')
  })

  test('"Register" link navigates to /register', async ({ page }) => {
    await page.goto('/login')
    await page.click('text=Register')
    await expect(page).toHaveURL('/register')
  })
})
