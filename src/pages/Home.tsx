import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export function Home() {
  const { isAuthenticated } = useAuth()

  return (
    <div className="page home-page">
      <h1>Welcome to AuthCore Web</h1>
      <p className="subtitle">
        A modern authentication client for AuthCore -- the headless IAM engine.
      </p>

      {isAuthenticated ? (
        <div className="card">
          <p>You are logged in.</p>
          <Link to="/dashboard" className="btn btn-primary">Go to Dashboard</Link>
        </div>
      ) : (
        <div className="card">
          <p>Get started by creating an account or logging in.</p>
          <div className="btn-group">
            <Link to="/register" className="btn btn-primary">Register</Link>
            <Link to="/login" className="btn btn-outline">Login</Link>
          </div>
        </div>
      )}
    </div>
  )
}
