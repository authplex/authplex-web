import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react'
import { api } from '../api/authplex'
import type { UserInfo } from '../types/auth'

interface AuthState {
  user: UserInfo | null
  sessionToken: string | null
  isAuthenticated: boolean
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  loginWithSession: (token: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserInfo | null>(null)
  const [sessionToken, setSessionToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchUser = useCallback(async (token: string) => {
    try {
      const info = await api.userInfo(token)
      setUser(info)
      setSessionToken(token)
      sessionStorage.setItem('session_token', token)
    } catch {
      setUser(null)
      setSessionToken(null)
      sessionStorage.removeItem('session_token')
    }
  }, [])

  useEffect(() => {
    const stored = sessionStorage.getItem('session_token')
    if (stored) {
      fetchUser(stored).finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [fetchUser])

  const login = useCallback(async (email: string, password: string) => {
    const session = await api.login(email, password)
    await fetchUser(session.session_token)
  }, [fetchUser])

  const loginWithSession = useCallback(async (token: string) => {
    await fetchUser(token)
  }, [fetchUser])

  const logout = useCallback(async () => {
    if (sessionToken) {
      try {
        await api.logout(sessionToken)
      } catch {
        // proceed even if server logout fails
      }
    }
    setUser(null)
    setSessionToken(null)
    sessionStorage.removeItem('session_token')
    sessionStorage.removeItem('access_token')
    sessionStorage.removeItem('code_verifier')
  }, [sessionToken])

  return (
    <AuthContext.Provider
      value={{
        user,
        sessionToken,
        isAuthenticated: !!user,
        loading,
        login,
        loginWithSession,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
