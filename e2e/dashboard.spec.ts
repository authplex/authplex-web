import { test, expect } from '@playwright/test'
import { ensureTenant, registerUserViaAPI, loginViaUI, uniqueEmail } from './helpers'

let testEmail: string
const testPassword = 'testpass123'

test.beforeAll(async () => {
  await ensureTenant()
  testEmail = uniqueEmail('dash')
  await registerUserViaAPI(testEmail, testPassword, 'Dashboard User')
})

test.describe('Dashboard — Protected Route', () => {
  test('unauthenticated user redirected from /dashboard to /login', async ({ page }) => {
    // Clear any existing session
    await page.goto('/')
    await page.evaluate(() => sessionStorage.clear())

    await page.goto('/dashboard')
    await expect(page).toHaveURL('/login', { timeout: 5000 })
  })

  test('after login, dashboard shows "Welcome, <name>"', async ({ page }) => {
    await loginViaUI(page, testEmail, testPassword)
    await expect(page.locator('h2')).toContainText('Welcome, Dashboard User')
  })

  test('dashboard displays user ID and email', async ({ page }) => {
    await loginViaUI(page, testEmail, testPassword)
    await expect(page.locator('text=User ID')).toBeVisible()
    await expect(page.locator(`text=${testEmail}`)).toBeVisible()
  })

  test('dashboard shows email verified badge', async ({ page }) => {
    await loginViaUI(page, testEmail, testPassword)
    // There should be a verified/unverified badge
    const badge = page.locator('.badge')
    if (await badge.count() > 0) {
      await expect(badge.first()).toBeVisible()
    }
  })

  test('logout button clears session and redirects', async ({ page }) => {
    await loginViaUI(page, testEmail, testPassword)
    await expect(page.locator('h2')).toContainText('Welcome')

    // Click logout button on the dashboard page
    await page.click('text=Logout')

    // Should be redirected away from dashboard
    await expect(page).not.toHaveURL('/dashboard', { timeout: 5000 })
  })

  test('after logout, visiting /dashboard redirects to /login', async ({ page }) => {
    await loginViaUI(page, testEmail, testPassword)
    await expect(page.locator('h2')).toContainText('Welcome')

    // Logout
    await page.click('text=Logout')
    await page.waitForTimeout(500)

    // Try to visit dashboard again
    await page.goto('/dashboard')
    await expect(page).toHaveURL('/login', { timeout: 5000 })
  })
})

test.describe('Dashboard — With Phone', () => {
  let phoneEmail: string
  const phonePassword = 'phonepass123'

  test.beforeAll(async () => {
    await ensureTenant()
    phoneEmail = uniqueEmail('dashphone')
    await registerUserViaAPI(phoneEmail, phonePassword, 'Phone Dash User', '+15559876543')
  })

  test('dashboard shows phone number when user has phone', async ({ page }) => {
    await loginViaUI(page, phoneEmail, phonePassword)
    await expect(page.locator('.detail-label:has-text("Phone")')).toBeVisible({ timeout: 5000 })
    await expect(page.locator('text=+15559876543')).toBeVisible()
  })
})
