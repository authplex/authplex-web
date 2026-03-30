# AuthCore Web

React + Vite + TypeScript web client for the AuthCore headless IAM engine.

## Quick Start

```bash
cp .env.example .env    # configure API URL and tenant
npm install
npm run dev             # http://localhost:5173
```

## Pages

| Route              | Description                         |
| ------------------ | ----------------------------------- |
| `/`                | Welcome / landing page              |
| `/register`        | User registration form              |
| `/login`           | Email + password login              |
| `/otp-login`       | Passwordless OTP login              |
| `/forgot-password` | Password reset via OTP              |
| `/dashboard`       | Protected user dashboard            |
| `/callback`        | OAuth2 authorization code callback  |

## Environment Variables

| Variable             | Default                  | Description          |
| -------------------- | ------------------------ | -------------------- |
| `VITE_AUTHCORE_URL`  | `http://localhost:8080`  | AuthCore server URL  |
| `VITE_TENANT_ID`     | `default`                | Tenant identifier    |

## Build

```bash
npm run build    # outputs to dist/
npm run preview  # preview production build
```
