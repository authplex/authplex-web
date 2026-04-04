import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  timeout: 30000,
  retries: 0,
  workers: 1,
  use: {
    baseURL: 'http://localhost:5174',
    headless: true,
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
  ],
  webServer: [
    {
      command: 'AUTHPLEX_CORS_ORIGINS=http://localhost:5174 AUTHPLEX_HTTP_PORT=9092 ../authPlex/bin/authplex',
      port: 9092,
      timeout: 15000,
      reuseExistingServer: true,
    },
    {
      command: 'VITE_AUTHPLEX_URL=http://localhost:9092 VITE_TENANT_ID=default npm run dev -- --port 5174',
      port: 5174,
      timeout: 15000,
      reuseExistingServer: true,
    },
  ],
})
