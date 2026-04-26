import { Outlet, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

export default function Layout() {
  const { user, logout } = useAuth()
  const location = useLocation()

  const navLinks = [
    { to: '/', label: 'Discover' },
    { to: '/bip', label: 'Build in Public' },
    { to: '/hall-of-fame', label: 'Hall of Fame' },
    { to: '/blog', label: 'Blog' },
    { to: '/pricing', label: 'Pricing' },
    { to: '/submit', label: 'Submit Tool' },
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
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', height: 60, gap: 24 }}>
          {/* Logo */}
          <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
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
          <div style={{ display: 'flex', gap: 2, flex: 1, overflowX: 'auto' }}>
            {navLinks.map(l => {
              const active = l.to === '/' ? location.pathname === '/' : location.pathname.startsWith(l.to)
              return (
                <Link key={l.to} to={l.to} style={{
                  textDecoration: 'none',
                  padding: '6px 10px',
                  borderRadius: 6,
                  fontSize: 13,
                  fontFamily: 'var(--font-display)',
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  color: active ? 'var(--accent)' : 'var(--text-secondary)',
                  background: active ? 'var(--accent-glow)' : 'transparent',
                  transition: 'color 0.15s, background 0.15s',
                }}>{l.label}</Link>
              )
            })}
          </div>

          {/* Auth */}
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
              <Link to="/dashboard" style={{
                textDecoration: 'none', fontSize: 13,
                fontFamily: 'var(--font-display)', fontWeight: 600,
                color: 'var(--text-secondary)',
                padding: '6px 10px', borderRadius: 6,
                transition: 'color 0.15s',
              }}>Dashboard</Link>
              <button className="btn-ghost" style={{ fontSize: 13 }} onClick={logout}>Logout</button>
            </div>
          ) : (
            <Link to="/login" style={{ flexShrink: 0 }}>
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
        padding: '40px 24px',
        color: 'var(--text-muted)',
        fontSize: 13,
        fontFamily: 'var(--font-display)',
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 22, height: 22, borderRadius: 5, background: 'linear-gradient(135deg, #7c6af7, #f97316)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 800, color: 'white' }}>N</div>
            <span style={{ fontWeight: 700, color: 'var(--text-secondary)' }}>NextBigTool</span>
          </div>
          <p>© 2025 NextBigTool · Built for indie hackers &amp; AI builders</p>
          <div style={{ display: 'flex', gap: 16 }}>
            <Link to="/bip" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Build in Public</Link>
            <Link to="/blog" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Blog</Link>
            <Link to="/hall-of-fame" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Hall of Fame</Link>
            <Link to="/pricing" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Pricing</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
