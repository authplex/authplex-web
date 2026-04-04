import { test, expect } from '@playwright/test'
import { ensureTenant } from './helpers'

test.beforeAll(async () => {
  await ensureTenant()
})

test.describe('Home Page', () => {
  test('renders welcome message and CTA buttons', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('h1')).toContainText('Welcome to AuthPlex Web')
    await expect(page.locator('.btn-group >> text=Register')).toBeVisible()
    await expect(page.locator('.btn-group >> text=Login')).toBeVisible()
  })

  test('Register link navigates to /register', async ({ page }) => {
    await page.goto('/')
    await page.click('.btn-group >> text=Register')
    await expect(page).toHaveURL('/register')
  })

  test('Login link navigates to /login', async ({ page }) => {
    await page.goto('/')
    await page.click('.btn-group >> text=Login')
    await expect(page).toHaveURL('/login')
  })

  test('navbar is present with brand and links', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.nav-brand')).toContainText('AuthPlex Web')
    await expect(page.locator('.nav-links >> text=Home')).toBeVisible()
    await expect(page.locator('.nav-links >> text=Login')).toBeVisible()
    await expect(page.locator('.nav-links >> text=Register')).toBeVisible()
  })
})
