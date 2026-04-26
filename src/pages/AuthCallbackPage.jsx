import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function AuthCallbackPage() {
  const { login } = useAuth()
  const navigate = useNavigate()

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

    // Decode JWT to get user info (no library needed — just parse the payload)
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
      navigate('/dashboard', { replace: true })
    } catch {
      navigate('/login', { replace: true })
    }
  }, [])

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