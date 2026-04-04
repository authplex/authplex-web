import { test, expect } from '@playwright/test'
import { ensureTenant, registerUserViaAPI, loginViaUI, uniqueEmail } from './helpers'

let testEmail: string
const testPassword = 'testpass123'

test.beforeAll(async () => {
  await ensureTenant()
  testEmail = uniqueEmail('nav')
  await registerUserViaAPI(testEmail, testPassword, 'Nav User')
})

test.describe('Navigation — Unauthenticated', () => {
  test('navbar shows Home, Login, Register when logged out', async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => sessionStorage.clear())
    await page.goto('/')

    await expect(page.locator('.nav-links >> text=Home')).toBeVisible()
    await expect(page.locator('.nav-links >> text=Login')).toBeVisible()
    await expect(page.locator('.nav-links >> text=Register')).toBeVisible()
    // Dashboard and Logout should NOT be visible
    await expect(page.locator('.nav-links >> text=Dashboard')).not.toBeVisible()
    await expect(page.locator('.nav-logout')).not.toBeVisible()
  })

  test('clicking Home in navbar navigates to /', async ({ page }) => {
    await page.goto('/register')
    await page.click('.nav-links >> text=Home')
    await expect(page).toHaveURL('/')
  })

  test('clicking Login in navbar navigates to /login', async ({ page }) => {
    await page.goto('/')
    await page.click('.nav-links >> text=Login')
    await expect(page).toHaveURL('/login')
  })

  test('clicking Register in navbar navigates to /register', async ({ page }) => {
    await page.goto('/')
    await page.click('.nav-links >> text=Register')
    await expect(page).toHaveURL('/register')
  })
})

test.describe('Navigation — Authenticated', () => {
  test('navbar shows Dashboard and Logout when logged in', async ({ page }) => {
    await loginViaUI(page, testEmail, testPassword)

    await expect(page.locator('.nav-links >> text=Dashboard')).toBeVisible()
    await expect(page.locator('.nav-logout')).toBeVisible()
    // Login and Register should NOT be visible
    await expect(page.locator('.nav-links >> text=Login')).not.toBeVisible()
    await expect(page.locator('.nav-links >> text=Register')).not.toBeVisible()
  })

  test('clicking Dashboard in navbar navigates to /dashboard', async ({ page }) => {
    await loginViaUI(page, testEmail, testPassword)
    await page.click('.nav-links >> text=Home')
    await expect(page).toHaveURL('/')

    await page.click('.nav-links >> text=Dashboard')
    await expect(page).toHaveURL('/dashboard')
  })

  test('home page shows "Go to Dashboard" when logged in', async ({ page }) => {
    await loginViaUI(page, testEmail, testPassword)
    await page.goto('/')

    await expect(page.locator('text=You are logged in')).toBeVisible()
    await expect(page.locator('text=Go to Dashboard')).toBeVisible()
  })

  test('clicking Logout returns to unauthenticated state', async ({ page }) => {
    await loginViaUI(page, testEmail, testPassword)
    await page.click('.nav-logout')
    await page.waitForTimeout(500)

    // Should see Login/Register again
    await expect(page.locator('.nav-links >> text=Login')).toBeVisible()
    await expect(page.locator('.nav-links >> text=Register')).toBeVisible()
  })
})
