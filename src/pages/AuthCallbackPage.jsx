import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function AuthCallbackPage() {
  const { login, user } = useAuth()
  const navigate = useNavigate()
  const [loginDone, setLoginDone] = useState(false)
  const [loginError, setLoginError] = useState(null)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const token = params.get('token')
    const refreshToken = params.get('refreshToken')
    const error = params.get('error')

    if (error) {
      navigate('/login?error=' + encodeURIComponent(error), { replace: true })
      return
    }

    if (!token || !refreshToken) {
      navigate('/login', { replace: true })
      return
    }

    try {
      const payload = JSON.parse(atob(token.split('.')[1]))
      login({
        accessToken: token,
        refreshToken,
        userId: payload.userId,
        email: payload.sub,
        role: payload.role,
        emailVerified: true,
        profileComplete: payload.profileComplete,
      })
      setLoginDone(true)
    } catch {
      setLoginError(true)
    }
  }, [])

  // Navigate only after user state is confirmed set
  useEffect(() => {
    if (loginError) {
      navigate('/login', { replace: true })
      return
    }
    if (loginDone && user) {
      navigate('/dashboard', { replace: true })
    }
  }, [loginDone, user, loginError])

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: 32, height: 32, border: '3px solid var(--accent)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 16px' }} />
        <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 14 }}>Signing you in…</p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
