import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../hooks/useAuth'

const STATUS_COLORS = {
  PENDING:  { bg: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: 'rgba(245,158,11,0.3)' },
  APPROVED: { bg: 'rgba(34,197,94,0.1)',   color: '#22c55e', border: 'rgba(34,197,94,0.3)' },
  REJECTED: { bg: 'rgba(239,68,68,0.1)',   color: '#ef4444', border: 'rgba(239,68,68,0.3)' },
  DRAFT:    { bg: 'rgba(100,116,139,0.1)', color: '#94a3b8', border: 'rgba(100,116,139,0.2)' },
}

function StatusBadge({ status }) {
  const s = STATUS_COLORS[status] || STATUS_COLORS.DRAFT
  return (
    <span style={{ fontSize: 10, fontFamily: 'var(--font-display)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', background: s.bg, color: s.color, border: `1px solid ${s.border}`, borderRadius: 20, padding: '3px 8px' }}>
      {status}
    </span>
  )
}

export default function AdminDashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState('pending')
  const [stats, setStats] = useState(null)
  const [tools, setTools] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user && user.role !== 'ADMIN') { navigate('/dashboard'); return }
    loadDashboard()
  }, [user])

  async function loadDashboard() {
    setLoading(true)
    try {
      const [statsRes, toolsRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/tools'),
      ])
      setStats(statsRes.data.data)
      setTools(toolsRes.data.data || [])
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  async function loadUsers() {
    try {
      const res = await api.get('/admin/users')
      setUsers(res.data.data || [])
    } catch (e) {}
  }

  async function updateStatus(toolId, status) {
    try {
      await api.put(`/admin/tools/${toolId}/status`, { status })
      setTools(prev => prev.map(t => t.id === toolId ? { ...t, status } : t))
    } catch (e) {
      alert('Failed to update status')
    }
  }

  const pendingTools = tools.filter(t => t.status === 'PENDING')
  const filteredTools = tab === 'pending' ? pendingTools : tab === 'all' ? tools : users

  return (
    <div className="page-enter" style={{ maxWidth: 1000, margin: '0 auto', padding: '48px 24px 80px' }}>
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 28, letterSpacing: '-0.02em', marginBottom: 4 }}>Admin Dashboard</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Manage tools and users</p>
      </div>

      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12, marginBottom: 36 }}>
          {[
            { label: 'Total Users', n: stats.totalUsers },
            { label: 'Total Tools', n: stats.totalTools },
            { label: 'Pending Review', n: stats.pendingTools },
            { label: 'Approved', n: stats.approvedTools },
          ].map(s => (
            <div key={s.label} className="card" style={{ padding: '16px 20px' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 24, color: 'var(--accent)', marginBottom: 2 }}>{s.n}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-display)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.label}</div>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', gap: 4, borderBottom: '1px solid var(--border)', marginBottom: 28 }}>
        {[['pending', 'Pending Review'], ['all', 'All Tools'], ['users', 'Users']].map(([v, l]) => (
          <button key={v} className="btn-ghost" onClick={() => { setTab(v); if (v === 'users') loadUsers() }} style={{
            padding: '10px 16px', borderRadius: '6px 6px 0 0',
            borderBottom: tab === v ? '2px solid var(--accent)' : '2px solid transparent',
            color: tab === v ? 'var(--accent)' : 'var(--text-secondary)',
            fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 13,
          }}>{l}{v === 'pending' && pendingTools.length > 0 && <span style={{ marginLeft: 6, background: '#ef4444', color: 'white', borderRadius: 10, padding: '1px 6px', fontSize: 10 }}>{pendingTools.length}</span>}</button>
        ))}
      </div>

      {loading ? (
        <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 40 }}>Loading…</div>
      ) : tab === 'users' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {users.map(u => (
            <div key={u.id} className="card" style={{ padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 14 }}>{u.email}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u.role} · {u.emailVerified ? 'Verified' : 'Unverified'}</div>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u.createdAt?.split('T')[0]}</div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filteredTools.length === 0 && (
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
              No tools found
            </div>
          )}
          {filteredTools.map(tool => (
            <div key={tool.id} className="card" style={{ padding: '18px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                {tool.logoUrl ? (
                  <img src={tool.logoUrl} alt={tool.productName} style={{ width: 40, height: 40, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }} />
                ) : (
                  <div style={{ width: 40, height: 40, borderRadius: 8, background: 'linear-gradient(135deg, var(--accent), #f97316)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontFamily: 'var(--font-display)', fontWeight: 800, flexShrink: 0 }}>
                    {tool.productName?.[0]}
                  </div>
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 2 }}>
                    <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14 }}>{tool.productName}</span>
                    <StatusBadge status={tool.status} />
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{tool.tagline}</p>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>by {tool.submittedByEmail}</p>
                </div>
                <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                  {tool.status !== 'APPROVED' && (
                    <button className="btn-primary" style={{ fontSize: 12, padding: '6px 12px', background: '#22c55e', borderColor: '#22c55e' }}
                      onClick={() => updateStatus(tool.id, 'APPROVED')}>Approve</button>
                  )}
                  {tool.status !== 'REJECTED' && (
                    <button className="btn-secondary" style={{ fontSize: 12, padding: '6px 12px', color: '#ef4444', borderColor: '#ef4444' }}
                      onClick={() => updateStatus(tool.id, 'REJECTED')}>Reject</button>
                  )}
                  <a href={tool.websiteUrl} target="_blank" rel="noopener noreferrer">
                    <button className="btn-ghost" style={{ fontSize: 12, padding: '6px 10px' }}>Visit ↗</button>
                  </a>
                </div>
              </div>
              {tool.description && (
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border)', lineHeight: 1.5 }}>
                  {tool.description.length > 200 ? tool.description.slice(0, 200) + '…' : tool.description}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
