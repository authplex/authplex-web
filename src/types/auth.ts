export interface RegisterResponse {
  user_id: string
  email: string
  verification_sent: boolean
}

export interface Session {
  session_token: string
  expires_in: number
}

export interface TokenResponse {
  access_token: string
  token_type: string
  expires_in: number
  refresh_token?: string
  id_token?: string
}

export interface UserInfo {
  sub: string
  email: string
  email_verified?: boolean
  name: string
  phone_number?: string
  roles?: string[]
  permissions?: string[]
}
