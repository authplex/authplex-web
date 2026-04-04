import { useState, type FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { api } from '../api/authplex'
import { useAuth } from '../auth/AuthContext'

export function OTPLogin() {
  const [step, setStep] = useState<'email' | 'code'>('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { loginWithSession } = useAuth()
  const navigate = useNavigate()

  const handleRequestOtp = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      await api.requestOtp(email, 'login')
      setStep('code')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send OTP.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const session = await api.verifyOtp(email, code)
      await loginWithSession(session.session_token)
      navigate('/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid OTP code.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page">
      <h1>OTP Login</h1>

      {error && <div className="error-message">{error}</div>}

      {step === 'email' ? (
        <form onSubmit={handleRequestOtp} className="form">
          <p className="form-description">
            Enter your email to receive a one-time login code.
          </p>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="jane@example.com"
            />
          </div>
          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Sending...' : 'Send OTP'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="form">
          <p className="form-description">
            A 6-digit code has been sent to <strong>{email}</strong>.
          </p>
          <div className="form-group">
            <label htmlFor="code">OTP Code</label>
            <input
              id="code"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
              maxLength={6}
              pattern="[0-9]{6}"
              placeholder="123456"
              autoComplete="one-time-code"
            />
          </div>
          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Verifying...' : 'Verify & Login'}
          </button>
          <button
            type="button"
            className="btn btn-outline btn-block"
            onClick={() => { setStep('email'); setCode(''); setError('') }}
          >
            Back
          </button>
        </form>
      )}

      <p className="form-footer">
        <Link to="/login">Back to Login</Link>
      </p>
    </div>
  )
}
