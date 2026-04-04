import { test, expect } from '@playwright/test'
import { ensureTenant, uniqueEmail, registerUserViaAPI } from './helpers'

test.beforeAll(async () => {
  await ensureTenant()
})

test.describe('Register Page', () => {
  test('shows registration form with all fields', async ({ page }) => {
    await page.goto('/register')
    await expect(page.locator('h1')).toContainText('Create Account')
    await expect(page.locator('#name')).toBeVisible()
    await expect(page.locator('#email')).toBeVisible()
    await expect(page.locator('#password')).toBeVisible()
    await expect(page.locator('#confirmPassword')).toBeVisible()
    await expect(page.locator('#phone')).toBeVisible()
    await expect(page.locator('button[type="submit"]')).toContainText('Register')
  })

  test('successful registration shows success message', async ({ page }) => {
    const email = uniqueEmail('reg')
    await page.goto('/register')
    await page.fill('#name', 'Test User')
    await page.fill('#email', email)
    await page.fill('#password', 'testpass123')
    await page.fill('#confirmPassword', 'testpass123')
    await page.click('button[type="submit"]')

    await expect(page.locator('.success-message')).toBeVisible({ timeout: 10000 })
    await expect(page.locator('.success-message')).toContainText('Account created')
  })

  test('successful registration clears form fields', async ({ page }) => {
    const email = uniqueEmail('regclear')
    await page.goto('/register')
    await page.fill('#name', 'Clear User')
    await page.fill('#email', email)
    await page.fill('#password', 'testpass123')
    await page.fill('#confirmPassword', 'testpass123')
    await page.click('button[type="submit"]')

    await expect(page.locator('.success-message')).toBeVisible({ timeout: 10000 })
    // Fields should be cleared after success
    await expect(page.locator('#name')).toHaveValue('')
    await expect(page.locator('#email')).toHaveValue('')
  })

  test('mismatched passwords shows client-side error', async ({ page }) => {
    await page.goto('/register')
    await page.fill('#name', 'Mismatch User')
    await page.fill('#email', 'mismatch@example.com')
    await page.fill('#password', 'password123')
    await page.fill('#confirmPassword', 'different456')
    await page.click('button[type="submit"]')

    await expect(page.locator('.error-message')).toContainText('Passwords do not match')
  })

  test('short password is blocked by form validation', async ({ page }) => {
    await page.goto('/register')
    await page.fill('#name', 'Short Pass')
    await page.fill('#email', 'short@example.com')
    await page.fill('#password', 'short')
    await page.fill('#confirmPassword', 'short')
    await page.click('button[type="submit"]')

    // HTML5 minLength prevents submission — should still be on /register
    await expect(page).toHaveURL('/register')
    // No success message should appear
    await expect(page.locator('.success-message')).not.toBeVisible()
  })

  test('duplicate email shows server error', async ({ page }) => {
    const email = uniqueEmail('dup')
    // Register first via API
    await registerUserViaAPI(email, 'testpass123', 'Dup User')

    // Try to register same email via UI
    await page.goto('/register')
    await page.fill('#name', 'Dup User 2')
    await page.fill('#email', email)
    await page.fill('#password', 'testpass123')
    await page.fill('#confirmPassword', 'testpass123')
    await page.click('button[type="submit"]')

    await expect(page.locator('.error-message')).toBeVisible({ timeout: 10000 })
  })

  test('register with phone number succeeds', async ({ page }) => {
    const email = uniqueEmail('phone')
    await page.goto('/register')
    await page.fill('#name', 'Phone User')
    await page.fill('#email', email)
    await page.fill('#password', 'testpass123')
    await page.fill('#confirmPassword', 'testpass123')
    await page.fill('#phone', '+15551234567')
    await page.click('button[type="submit"]')

    await expect(page.locator('.success-message')).toBeVisible({ timeout: 10000 })
  })

  test('submit button shows loading state', async ({ page }) => {
    const email = uniqueEmail('loading')
    await page.goto('/register')
    await page.fill('#name', 'Loading User')
    await page.fill('#email', email)
    await page.fill('#password', 'testpass123')
    await page.fill('#confirmPassword', 'testpass123')
    await page.click('button[type="submit"]')

    // Button should show "Creating Account..." briefly
    await expect(page.locator('button[type="submit"]')).toContainText('Creating Account...')
  })

  test('"Already have an account?" link navigates to /login', async ({ page }) => {
    await page.goto('/register')
    await page.click('text=Login')
    await expect(page).toHaveURL('/login')
  })
})
