import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { api } from '../api/authcore'
import type { UserInfo } from '../types/auth'

export function Dashboard() {
  const { sessionToken, logout } = useAuth()
  const [user, setUser] = useState<UserInfo | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!sessionToken) return
    api
      .userInfo(sessionToken)
      .then(setUser)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load user info'))
      .finally(() => setLoading(false))
  }, [sessionToken])

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner" />
        <p>Loading dashboard...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="page">
        <h1>Dashboard</h1>
        <div className="error-message">{error}</div>
      </div>
    )
  }

  return (
    <div className="page">
      <h1>Dashboard</h1>

      {user && (
        <div className="card user-card">
          <h2>Welcome, {user.name}</h2>

          <div className="user-details">
            <div className="detail-row">
              <span className="detail-label">User ID</span>
              <span className="detail-value">{user.sub}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Email</span>
              <span className="detail-value">
                {user.email}
                {user.email_verified !== undefined && (
                  <span className={`badge ${user.email_verified ? 'badge-success' : 'badge-warn'}`}>
                    {user.email_verified ? 'verified' : 'unverified'}
                  </span>
                )}
              </span>
            </div>
            {user.phone_number && (
              <div className="detail-row">
                <span className="detail-label">Phone</span>
                <span className="detail-value">{user.phone_number}</span>
              </div>
            )}
          </div>

          {user.roles && user.roles.length > 0 && (
            <div className="section">
              <h3>Roles</h3>
              <div className="badges">
                {user.roles.map((role) => (
                  <span key={role} className="badge badge-primary">{role}</span>
                ))}
              </div>
            </div>
          )}

          {user.permissions && user.permissions.length > 0 && (
            <div className="section">
              <h3>Permissions</h3>
              <div className="badges">
                {user.permissions.map((perm) => (
                  <span key={perm} className="badge badge-secondary">{perm}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <button onClick={logout} className="btn btn-outline">
        Logout
      </button>
    </div>
  )
}
