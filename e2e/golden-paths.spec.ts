import { test, expect } from '@playwright/test'
import { ensureTenant, uniqueEmail, registerViaUI, loginViaUI, registerUserViaAPI } from './helpers'

test.beforeAll(async () => {
  await ensureTenant()
})

test.describe('Golden Path Flows', () => {
  test('Register -> Login -> Dashboard -> Logout', async ({ page }) => {
    const email = uniqueEmail('gp1')
    const password = 'goldenpass123'

    // Step 1: Register via UI
    await registerViaUI(page, { name: 'Golden User', email, password })
    await expect(page.locator('.success-message')).toBeVisible({ timeout: 10000 })

    // Step 2: Login via UI
    await page.goto('/login')
    await page.fill('#email', email)
    await page.fill('#password', password)
    await page.click('button[type="submit"]')
    await expect(page).toHaveURL('/dashboard', { timeout: 10000 })

    // Step 3: Dashboard shows user info
    await expect(page.locator('h2')).toContainText('Welcome, Golden User')
    await expect(page.locator(`text=${email}`)).toBeVisible()

    // Step 4: Logout
    await page.click('text=Logout')
    await page.waitForTimeout(500)

    // Step 5: Verify redirected and cannot access dashboard
    await page.goto('/dashboard')
    await expect(page).toHaveURL('/login', { timeout: 5000 })
  })

  test('Register with phone -> Login -> Dashboard shows phone', async ({ page }) => {
    const email = uniqueEmail('gp2')
    const password = 'phonepass123'
    const phone = '+15550001234'

    // Register with phone via UI
    await registerViaUI(page, { name: 'Phone GP User', email, password, phone })
    await expect(page.locator('.success-message')).toBeVisible({ timeout: 10000 })

    // Login
    await loginViaUI(page, email, password)

    // Dashboard shows phone
    await expect(page.locator('h2')).toContainText('Welcome, Phone GP User')
    await expect(page.locator(`text=${phone}`)).toBeVisible()
  })

  test('OTP Login flow — request OTP -> step 2 form visible', async ({ page }) => {
    const email = uniqueEmail('gp3')
    await registerUserViaAPI(email, 'testpass123', 'OTP GP User')

    // Go to OTP login
    await page.goto('/otp-login')
    await page.fill('#email', email)
    await page.click('button[type="submit"]')

    // Should transition to code entry
    await expect(page.locator('#code')).toBeVisible({ timeout: 10000 })
    await expect(page.locator(`text=${email}`)).toBeVisible()
  })

  test('Password Reset flow — request code -> step 2 form visible', async ({ page }) => {
    const email = uniqueEmail('gp4')
    await registerUserViaAPI(email, 'oldpass123', 'Reset GP User')

    // Go to forgot password
    await page.goto('/forgot-password')
    await page.fill('#email', email)
    await page.click('button[type="submit"]')

    // Should transition to code + new password
    await expect(page.locator('#code')).toBeVisible({ timeout: 10000 })
    await expect(page.locator('#newPassword')).toBeVisible()
    await expect(page.locator(`text=${email}`)).toBeVisible()
  })

  test('Session persistence — login, reload, still on dashboard', async ({ page }) => {
    const email = uniqueEmail('gp5')
    const password = 'persist123'
    await registerUserViaAPI(email, password, 'Persist User')

    // Login
    await loginViaUI(page, email, password)
    await expect(page.locator('h2')).toContainText('Welcome, Persist User')

    // Reload page — session should persist in sessionStorage
    await page.reload()
    await expect(page).toHaveURL('/dashboard', { timeout: 5000 })
    await expect(page.locator('h2')).toContainText('Welcome, Persist User')
  })

  test('Full nav flow: Home -> Register -> Login -> Dashboard -> Home -> Logout', async ({ page }) => {
    const email = uniqueEmail('gp6')
    const password = 'navflow123'

    // Home page
    await page.goto('/')
    await expect(page.locator('h1')).toContainText('Welcome to AuthPlex Web')

    // Navigate to Register
    await page.click('.btn-group >> text=Register')
    await expect(page).toHaveURL('/register')

    // Register
    await page.fill('#name', 'NavFlow User')
    await page.fill('#email', email)
    await page.fill('#password', password)
    await page.fill('#confirmPassword', password)
    await page.click('button[type="submit"]')
    await expect(page.locator('.success-message')).toBeVisible({ timeout: 10000 })

    // Navigate to Login
    await page.click('text=Login')
    await expect(page).toHaveURL('/login')

    // Login
    await page.fill('#email', email)
    await page.fill('#password', password)
    await page.click('button[type="submit"]')
    await expect(page).toHaveURL('/dashboard', { timeout: 10000 })

    // Go to Home via navbar
    await page.click('.nav-links >> text=Home')
    await expect(page).toHaveURL('/')
    await expect(page.locator('text=You are logged in')).toBeVisible()

    // Logout via navbar
    await page.click('.nav-logout')
    await page.waitForTimeout(500)
    await expect(page.locator('.nav-links >> text=Login')).toBeVisible()
  })
})
