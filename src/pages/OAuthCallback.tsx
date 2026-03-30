import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { api } from '../api/authcore'

export function OAuthCallback() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [error, setError] = useState('')

  useEffect(() => {
    const code = searchParams.get('code')
    const state = searchParams.get('state')
    const errorParam = searchParams.get('error')
    const errorDescription = searchParams.get('error_description')

    if (errorParam) {
      setError(errorDescription || errorParam)
      return
    }

    if (!code) {
      setError('No authorization code received.')
      return
    }

    const storedState = sessionStorage.getItem('oauth_state')
    if (state && storedState && state !== storedState) {
      setError('State mismatch. Possible CSRF attack.')
      return
    }

    const codeVerifier = sessionStorage.getItem('code_verifier')
    if (!codeVerifier) {
      setError('Missing PKCE code verifier.')
      return
    }

    const clientId = sessionStorage.getItem('oauth_client_id') || ''
    const redirectUri = `${window.location.origin}/callback`

    api
      .exchangeCode(code, redirectUri, codeVerifier, clientId)
      .then((tokens) => {
        sessionStorage.setItem('access_token', tokens.access_token)
        if (tokens.refresh_token) {
          sessionStorage.setItem('refresh_token', tokens.refresh_token)
        }
        if (tokens.id_token) {
          sessionStorage.setItem('id_token', tokens.id_token)
        }
        // Clean up PKCE/OAuth state
        sessionStorage.removeItem('code_verifier')
        sessionStorage.removeItem('oauth_state')
        sessionStorage.removeItem('oauth_client_id')
        navigate('/dashboard')
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Token exchange failed.')
      })
  }, [searchParams, navigate])

  if (error) {
    return (
      <div className="page">
        <h1>Authentication Error</h1>
        <div className="error-message">{error}</div>
        <a href="/login" className="btn btn-primary">Back to Login</a>
      </div>
    )
  }

  return (
    <div className="loading-container">
      <div className="spinner" />
      <p>Completing authentication...</p>
    </div>
  )
}
