import type { RegisterResponse, Session, TokenResponse, UserInfo } from '../types/auth'

const API_URL = import.meta.env.VITE_AUTHCORE_URL || 'http://localhost:8080'
const TENANT_ID = import.meta.env.VITE_TENANT_ID || 'default'

export class AuthCoreAPI {
  private baseUrl: string
  private tenantId: string

  constructor(baseUrl = API_URL, tenantId = TENANT_ID) {
    this.baseUrl = baseUrl
    this.tenantId = tenantId
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'X-Tenant-ID': this.tenantId,
        ...options.headers,
      },
    })
    const body = await res.json().catch(() => ({}))
    if (!res.ok) {
      const msg =
        (body as Record<string, Record<string, string>>)?.error?.message ||
        (body as Record<string, string>)?.message ||
        `Request failed (${res.status})`
      throw new Error(msg)
    }
    return (body as Record<string, unknown>).data as T ?? body as T
  }

  async register(email: string, password: string, name: string, phone?: string) {
    return this.request<RegisterResponse>('/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name, ...(phone && { phone }) }),
    })
  }

  async login(email: string, password: string) {
    return this.request<Session>('/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
  }

  async logout(sessionToken: string) {
    return this.request<void>('/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${sessionToken}` },
    })
  }

  async userInfo(sessionToken: string) {
    const res = await fetch(`${this.baseUrl}/userinfo`, {
      headers: {
        'X-Tenant-ID': this.tenantId,
        Authorization: `Bearer ${sessionToken}`,
      },
    })
    if (!res.ok) throw new Error('Failed to fetch user info')
    return res.json() as Promise<UserInfo>
  }

  async requestOtp(email: string, purpose: 'login' | 'verify' | 'reset') {
    return this.request<{ message: string }>('/otp/request', {
      method: 'POST',
      body: JSON.stringify({ email, purpose }),
    })
  }

  async verifyOtp(email: string, code: string) {
    return this.request<Session>('/otp/verify', {
      method: 'POST',
      body: JSON.stringify({ email, code }),
    })
  }

  async resetPassword(email: string, code: string, newPassword: string) {
    return this.request<{ message: string }>('/password/reset', {
      method: 'POST',
      body: JSON.stringify({ email, code, new_password: newPassword }),
    })
  }

  async exchangeCode(
    code: string,
    redirectUri: string,
    codeVerifier: string,
    clientId: string,
  ) {
    const form = `grant_type=authorization_code&code=${code}&redirect_uri=${encodeURIComponent(redirectUri)}&client_id=${clientId}&code_verifier=${codeVerifier}`
    const res = await fetch(`${this.baseUrl}/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'X-Tenant-ID': this.tenantId,
      },
      body: form,
    })
    if (!res.ok) throw new Error('Token exchange failed')
    return res.json() as Promise<TokenResponse>
  }

  async generateAgentKey(tenantId: string, clientId: string, apiKey: string): Promise<{api_key: string}> {
    const res = await fetch(`${this.baseUrl}/tenants/${tenantId}/clients/${clientId}/api-key`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-API-Key': apiKey },
    })
    const body = await res.json()
    if (!res.ok) throw new Error(body?.error?.message || 'Failed to generate API key')
    return body.data
  }

  async health() {
    const res = await fetch(`${this.baseUrl}/health`)
    return res.json() as Promise<Record<string, unknown>>
  }
}

export const api = new AuthCoreAPI()
