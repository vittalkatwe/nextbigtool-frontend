import { Outlet, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

export default function Layout() {
  const { user, logout } = useAuth()
  const location = useLocation()

  const navLinks = [
    { to: '/', label: 'Discover' },
    { to: '/submit', label: 'Submit Tool' },
    { to: '/advertise', label: 'Advertise' },
  ]

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Nav */}
      <nav style={{
        position: 'sticky', top: 0, zIndex: 50,
        background: 'rgba(10,10,15,0.85)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid var(--border)',
      }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', height: 60, gap: 32 }}>
          {/* Logo */}
          <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              width: 28, height: 28, borderRadius: 7,
              background: 'linear-gradient(135deg, #7c6af7, #f97316)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 12, fontWeight: 800, color: 'white', fontFamily: 'var(--font-display)',
            }}>N</div>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 15, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
              NextBigTool
            </span>
          </Link>

          {/* Links */}
          <div style={{ display: 'flex', gap: 4, flex: 1 }}>
            {navLinks.map(l => (
              <Link key={l.to} to={l.to} style={{
                textDecoration: 'none',
                padding: '6px 12px',
                borderRadius: 6,
                fontSize: 13,
                fontFamily: 'var(--font-display)',
                fontWeight: 600,
                color: location.pathname === l.to ? 'var(--accent)' : 'var(--text-secondary)',
                background: location.pathname === l.to ? 'var(--accent-glow)' : 'transparent',
                transition: 'color 0.15s, background 0.15s',
              }}>{l.label}</Link>
            ))}
          </div>

          {/* Auth */}
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Link to="/dashboard" style={{
                textDecoration: 'none', fontSize: 13,
                fontFamily: 'var(--font-display)', fontWeight: 600,
                color: 'var(--text-secondary)',
              }}>Dashboard</Link>
              <button className="btn-ghost" style={{ fontSize: 13 }} onClick={logout}>Logout</button>
            </div>
          ) : (
            <Link to="/login">
              <button className="btn-primary" style={{ padding: '7px 16px', fontSize: 13 }}>Sign in</button>
            </Link>
          )}
        </div>
      </nav>

      {/* Content */}
      <main>
        <Outlet />
      </main>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid var(--border)',
        marginTop: 80,
        padding: '32px 24px',
        textAlign: 'center',
        color: 'var(--text-muted)',
        fontSize: 13,
        fontFamily: 'var(--font-display)',
      }}>
        <p>© 2025 NextBigTool · Built for indie hackers & AI builders</p>
      </footer>
    </div>
  )
}