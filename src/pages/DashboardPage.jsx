import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../hooks/useAuth'
import { CATEGORIES } from '../lib/constants'

const STATUS_COLORS = {
  PENDING:  { bg: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: 'rgba(245,158,11,0.3)' },
  APPROVED: { bg: 'rgba(34,197,94,0.1)',   color: '#22c55e', border: 'rgba(34,197,94,0.3)' },
  REJECTED: { bg: 'rgba(239,68,68,0.1)',   color: '#ef4444', border: 'rgba(239,68,68,0.3)' },
  DRAFT:    { bg: 'rgba(100,116,139,0.1)', color: '#94a3b8', border: 'rgba(100,116,139,0.2)' },
  ACTIVE:   { bg: 'rgba(34,197,94,0.1)',   color: '#22c55e', border: 'rgba(34,197,94,0.3)' },
  COMPLETED:{ bg: 'rgba(100,116,139,0.1)', color: '#94a3b8', border: 'rgba(100,116,139,0.2)' },
}

function StatusBadge({ status }) {
  const s = STATUS_COLORS[status] || STATUS_COLORS.DRAFT
  return (
    <span style={{ fontSize: 10, fontFamily: 'var(--font-display)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', background: s.bg, color: s.color, border: `1px solid ${s.border}`, borderRadius: 20, padding: '3px 8px' }}>
      {status}
    </span>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [tab, setTab] = useState('tools')
  const [tools, setTools] = useState([])
  const [sponsors, setSponsors] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/tools/my').then(r => setTools(r.data.data || [])).catch(() => []),
      api.get('/sponsors/my').then(r => setSponsors(r.data.data || [])).catch(() => []),
    ]).finally(() => setLoading(false))
  }, [])

  return (
    <div className="page-enter" style={{ maxWidth: 900, margin: '0 auto', padding: '48px 24px 80px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 40, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 28, letterSpacing: '-0.02em', marginBottom: 4 }}>Dashboard</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{user?.email}</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/submit"><button className="btn-primary" style={{ fontSize: 13 }}>+ Submit Tool</button></Link>
          <Link to="/advertise"><button className="btn-secondary" style={{ fontSize: 13 }}>📣 Advertise</button></Link>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12, marginBottom: 36 }}>
        {[
          { label: 'Tools Submitted', n: tools.length },
          { label: 'Approved', n: tools.filter(t => t.status === 'APPROVED').length },
          { label: 'Pending Review', n: tools.filter(t => t.status === 'PENDING').length },
          { label: 'Campaigns', n: sponsors.length },
        ].map(s => (
          <div key={s.label} className="card" style={{ padding: '16px 20px' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 24, color: 'var(--accent)', marginBottom: 2 }}>{s.n}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-display)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, borderBottom: '1px solid var(--border)', marginBottom: 28 }}>
        {[['tools', 'My Tools'], ['campaigns', 'Campaigns']].map(([v, l]) => (
          <button key={v} className="btn-ghost" onClick={() => setTab(v)} style={{
            padding: '10px 16px', borderRadius: '6px 6px 0 0', borderBottom: tab === v ? '2px solid var(--accent)' : '2px solid transparent',
            color: tab === v ? 'var(--accent)' : 'var(--text-secondary)',
            fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 13,
          }}>{l}</button>
        ))}
      </div>

      {loading ? (
        <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 40 }}>Loading…</div>
      ) : tab === 'tools' ? (
        tools.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
            <p style={{ fontSize: 32, marginBottom: 12 }}>🛠️</p>
            <p style={{ fontFamily: 'var(--font-display)', fontWeight: 600, marginBottom: 16, color: 'var(--text-secondary)' }}>No tools submitted yet</p>
            <Link to="/submit"><button className="btn-primary">Submit Your First Tool</button></Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {tools.map(tool => {
              const cat = CATEGORIES.find(c => c.value === tool.category)?.label
              return (
                <div key={tool.id} className="card" style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 16 }}>
                  {tool.logoUrl ? (
                    <img src={tool.logoUrl} alt={tool.productName} style={{ width: 40, height: 40, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }} />
                  ) : (
                    <div style={{ width: 40, height: 40, borderRadius: 8, background: 'linear-gradient(135deg, var(--accent), #f97316)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontFamily: 'var(--font-display)', fontWeight: 800, flexShrink: 0 }}>
                      {tool.productName[0]}
                    </div>
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 2 }}>
                      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>{tool.productName}</span>
                      <StatusBadge status={tool.status} />
                    </div>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {cat && <span className="badge" style={{ marginRight: 8, fontSize: 9 }}>{cat}</span>}
                      {tool.tagline}
                    </p>
                  </div>
                  <a href={tool.websiteUrl} target="_blank" rel="noopener noreferrer">
                    <button className="btn-ghost" style={{ fontSize: 12, padding: '6px 10px' }}>Visit ↗</button>
                  </a>
                </div>
              )
            })}
          </div>
        )
      ) : (
        sponsors.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
            <p style={{ fontSize: 32, marginBottom: 12 }}>📣</p>
            <p style={{ fontFamily: 'var(--font-display)', fontWeight: 600, marginBottom: 16, color: 'var(--text-secondary)' }}>No campaigns yet</p>
            <Link to="/advertise"><button className="btn-primary">Start a Campaign</button></Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {sponsors.map(s => (
              <div key={s.id} className="card" style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                    <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14 }}>{s.productName}</span>
                    <StatusBadge status={s.status} />
                  </div>
                  <div style={{ display: 'flex', gap: 16, fontSize: 12, color: 'var(--text-muted)' }}>
                    <span>{s.duration?.replace('_', ' ')}</span>
                    <span>{s.estimatedImpressions}</span>
                    <span>{s.displayPrice}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  )
}