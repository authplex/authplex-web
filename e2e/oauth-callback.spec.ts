import { test, expect } from '@playwright/test'

test.describe('OAuth Callback Page', () => {
  test('callback with error param shows error message', async ({ page }) => {
    await page.goto('/callback?error=access_denied&error_description=User+denied+access')
    await expect(page.locator('h1')).toContainText('Authentication Error')
    await expect(page.locator('.error-message')).toContainText('User denied access')
  })

  test('callback without code param shows "No authorization code" error', async ({ page }) => {
    await page.goto('/callback')
    await expect(page.locator('.error-message')).toContainText('No authorization code')
  })

  test('callback with state mismatch shows CSRF error', async ({ page }) => {
    // Set a known state in sessionStorage, then visit with different state
    await page.goto('/')
    await page.evaluate(() => {
      sessionStorage.setItem('oauth_state', 'expected-state')
      sessionStorage.setItem('code_verifier', 'test-verifier')
    })
    await page.goto('/callback?code=test-code&state=wrong-state')
    await expect(page.locator('.error-message')).toContainText('State mismatch')
  })

  test('callback without code_verifier shows error', async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => {
      sessionStorage.removeItem('code_verifier')
      sessionStorage.removeItem('oauth_state')
    })
    await page.goto('/callback?code=test-code')
    await expect(page.locator('.error-message')).toContainText('code verifier')
  })

  test('"Back to Login" link on error page works', async ({ page }) => {
    await page.goto('/callback?error=server_error')
    await expect(page.locator('text=Back to Login')).toBeVisible()
    await page.click('text=Back to Login')
    await expect(page).toHaveURL('/login')
  })
})
