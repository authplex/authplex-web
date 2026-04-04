import { type Page, expect } from '@playwright/test'

export const AUTHPLEX_URL = 'http://localhost:9092'
export const TENANT_ID = 'default'

/**
 * Ensure the "default" tenant exists (idempotent — called in beforeAll).
 */
export async function ensureTenant() {
  await fetch(`${AUTHPLEX_URL}/tenants`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      id: TENANT_ID,
      domain: 'localhost',
      issuer: 'http://localhost:9092',
      algorithm: 'RS256',
    }),
  })
}

/**
 * Register a user via the API directly (faster than UI for setup).
 */
export async function registerUserViaAPI(
  email: string,
  password: string,
  name: string,
  phone?: string,
): Promise<string> {
  const res = await fetch(`${AUTHPLEX_URL}/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Tenant-ID': TENANT_ID,
    },
    body: JSON.stringify({ email, password, name, ...(phone && { phone }) }),
  })
  const body = await res.json()
  return body?.data?.user_id ?? ''
}

/**
 * Login via the API and return the session token.
 */
export async function loginViaAPI(email: string, password: string): Promise<string> {
  const res = await fetch(`${AUTHPLEX_URL}/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Tenant-ID': TENANT_ID,
    },
    body: JSON.stringify({ email, password }),
  })
  const body = await res.json()
  return body?.data?.session_token ?? ''
}

/**
 * Register a user through the UI form.
 */
export async function registerViaUI(
  page: Page,
  opts: { name: string; email: string; password: string; phone?: string },
) {
  await page.goto('/register')
  await page.fill('#name', opts.name)
  await page.fill('#email', opts.email)
  await page.fill('#password', opts.password)
  await page.fill('#confirmPassword', opts.password)
  if (opts.phone) {
    await page.fill('#phone', opts.phone)
  }
  await page.click('button[type="submit"]')
}

/**
 * Login through the UI and navigate to dashboard.
 */
export async function loginViaUI(page: Page, email: string, password: string) {
  await page.goto('/login')
  await page.fill('#email', email)
  await page.fill('#password', password)
  await page.click('button[type="submit"]')
  await expect(page).toHaveURL('/dashboard', { timeout: 10000 })
}

/**
 * Generate a unique email for each test to avoid collisions.
 */
export function uniqueEmail(prefix: string): string {
  const ts = Date.now()
  const rand = Math.random().toString(36).substring(2, 6)
  return `${prefix}-${ts}-${rand}@example.com`
}
