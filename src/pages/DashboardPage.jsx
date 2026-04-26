import { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../hooks/useAuth'
import { CATEGORIES } from '../lib/constants'

// ── Constants ─────────────────────────────────────────────────────────────────

const STATUS_COLORS = {
  PENDING:  { bg: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: 'rgba(245,158,11,0.3)' },
  APPROVED: { bg: 'rgba(34,197,94,0.1)',   color: '#22c55e', border: 'rgba(34,197,94,0.3)' },
  REJECTED: { bg: 'rgba(239,68,68,0.1)',   color: '#ef4444', border: 'rgba(239,68,68,0.3)' },
}

const PLAN_META = {
  FREE:  { label: 'Free',  color: '#94a3b8', icon: '🌱' },
  BASIC: { label: 'Basic', color: '#7c6af7', icon: '🚀' },
  CORE:  { label: 'Core',  color: '#f97316', icon: '⭐' },
}

const NAV = [
  { id: 'overview',          icon: '◈',  label: 'Overview' },
  { id: 'tools',             icon: '🛠',  label: 'My Tools' },
  { id: 'interested',        icon: '🎯',  label: 'Interested Users', core: true },
  { id: 'bip',               icon: '📝',  label: 'Build in Public' },
  { id: 'newsletter',        icon: '📨',  label: 'Newsletter' },
  { id: 'hof',               icon: '🏆',  label: 'Hall of Fame',     core: true },
  { id: 'plan',              icon: '💎',  label: 'My Plan' },
  { id: 'profile',           icon: '👤',  label: 'My Profile' },
  { id: 'settings',          icon: '⚙',   label: 'Settings' },
]

// ── Helpers ───────────────────────────────────────────────────────────────────

function Chip({ children, color }) {
  return (
    <span style={{
      fontSize: 11, fontFamily: 'var(--font-display)', fontWeight: 700,
      textTransform: 'uppercase', letterSpacing: '0.07em',
      background: `${color}18`, color, border: `1px solid ${color}44`,
      borderRadius: 20, padding: '2px 8px',
    }}>{children}</span>
  )
}

function StatCard({ icon, label, value, sub, color }) {
  return (
    <div className="card stagger-item" style={{ padding: '20px 22px' }}>
      <div style={{ fontSize: 22, marginBottom: 8 }}>{icon}</div>
      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 26, color: color || 'var(--accent)', marginBottom: 2 }}>
        {value}
      </div>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-display)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</div>
      {sub && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{sub}</div>}
    </div>
  )
}

function SectionHeader({ title, sub, action }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
      <div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 20, letterSpacing: '-0.02em', marginBottom: 3 }}>{title}</h2>
        {sub && <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{sub}</p>}
      </div>
      {action}
    </div>
  )
}

function Toggle({ label, value, onChange }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
      <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{label}</span>
      <div
        onClick={() => onChange(!value)}
        style={{
          width: 44, height: 24, borderRadius: 12, cursor: 'pointer',
          background: value ? 'var(--accent)' : 'var(--bg-elevated)',
          border: `1px solid ${value ? 'var(--accent)' : 'var(--border)'}`,
          position: 'relative', transition: 'all 0.2s', flexShrink: 0,
        }}
      >
        <div style={{
          position: 'absolute', top: 3, left: value ? 22 : 3,
          width: 16, height: 16, borderRadius: '50%',
          background: value ? 'white' : 'var(--text-muted)',
          transition: 'left 0.2s',
        }} />
      </div>
    </div>
  )
}

function CoreGate({ planType, feature }) {
  if (planType === 'CORE') return null
  return (
    <div style={{ textAlign: 'center', padding: '56px 24px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12 }}>
      <div style={{ fontSize: 40, marginBottom: 12 }}>🔒</div>
      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16, marginBottom: 6 }}>{feature}</div>
      <p style={{ fontSize: 13, color: 'var(--text-muted)', maxWidth: 320, margin: '0 auto 20px' }}>
        This feature is available on the Core plan.
      </p>
      <Link to="/pricing">
        <button className="btn-primary" style={{ fontSize: 13 }}>Upgrade to Core →</button>
      </Link>
    </div>
  )
}

// ── Section: Overview ─────────────────────────────────────────────────────────

function OverviewSection({ tools, subscription, bipPosts }) {
  const planType = subscription?.effectivePlan || 'FREE'
  const plan = PLAN_META[planType] || PLAN_META.FREE
  const approvedTools = tools.filter(t => t.status === 'APPROVED')
  const totalUpvotes = tools.reduce((s, t) => s + (t.upvoteCount || 0), 0)
  const totalComments = tools.reduce((s, t) => s + (t.commentCount || 0), 0)

  return (
    <div>
      <SectionHeader title="Overview" sub={`Welcome back — here's how everything is performing`} />

      {/* Plan strip */}
      <div className="card" style={{
        padding: '16px 20px', marginBottom: 24,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: 12,
        border: `1px solid ${plan.color}33`,
        background: `${plan.color}08`,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 28 }}>{plan.icon}</span>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14, color: plan.color }}>{plan.label} Plan</div>
            {subscription?.periodEnd && (
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                {subscription.subscriptionStatus === 'ACTIVE' && subscription.billingCycle === 'MONTHLY'
                  ? `Auto-renews ${new Date(subscription.periodEnd).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
                  : `Expires ${new Date(subscription.periodEnd).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
                }
              </div>
            )}
          </div>
        </div>
        {planType !== 'CORE' && (
          <Link to="/pricing">
            <button className="btn-primary" style={{ fontSize: 12, padding: '8px 16px' }}>Upgrade plan →</button>
          </Link>
        )}
      </div>

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 12, marginBottom: 28 }}>
        <StatCard icon="🛠" label="Tools" value={tools.length} />
        <StatCard icon="✅" label="Approved" value={approvedTools.length} color="#22c55e" />
        <StatCard icon="▲" label="Total Upvotes" value={totalUpvotes} color="#7c6af7" />
        <StatCard icon="💬" label="Comments" value={totalComments} color="#38bdf8" />
        <StatCard icon="📝" label="BIP Posts" value={bipPosts.length} color="#f59e0b" />
      </div>

      {/* Recent tools */}
      {tools.length > 0 && (
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>Recent Tools</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {tools.slice(0, 3).map(t => (
              <div key={t.id} className="card" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 36, height: 36, borderRadius: 8, background: t.logoUrl ? 'transparent' : 'linear-gradient(135deg,var(--accent),#f97316)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden' }}>
                  {t.logoUrl ? <img src={t.logoUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ color: 'white', fontWeight: 800 }}>{t.productName[0]}</span>}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13 }}>{t.productName}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>▲ {t.upvoteCount} · 💬 {t.commentCount}</div>
                </div>
                <Chip color={STATUS_COLORS[t.status]?.color || '#94a3b8'}>{t.status}</Chip>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Analytics Panel ───────────────────────────────────────────────────────────

function TrendBadge({ value }) {
  if (value === 0) return <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>— same</span>
  const up = value > 0
  return (
    <span style={{ fontSize: 11, fontWeight: 700, color: up ? '#22c55e' : '#ef4444' }}>
      {up ? '▲' : '▼'} {Math.abs(value)}%
    </span>
  )
}

function MiniStat({ label, value, color, sub }) {
  return (
    <div style={{ background: 'var(--bg-elevated)', borderRadius: 10, padding: '14px 16px', minWidth: 110, flex: '1 1 110px' }}>
      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22, color: color || 'var(--accent)', lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginTop: 4 }}>{label}</div>
      {sub && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{sub}</div>}
    </div>
  )
}

function BarChart({ data }) {
  if (!data?.length) return null
  const max = Math.max(...data.map(d => d.count), 1)
  const show = data.slice(-30)
  return (
    <div>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-display)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 10 }}>
        Daily Views — Last 30 Days
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 60, padding: '0 2px' }}>
        {show.map((d, i) => (
          <div key={i} title={`${d.date}: ${d.count}`} style={{
            flex: 1, minWidth: 4,
            height: `${Math.max(2, (d.count / max) * 100)}%`,
            background: d.count === 0 ? 'var(--border)' : 'var(--accent)',
            borderRadius: '2px 2px 0 0',
            opacity: 0.85,
            transition: 'opacity 0.15s',
            cursor: 'default',
          }} />
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
        <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{show[0]?.date}</span>
        <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{show[show.length - 1]?.date}</span>
      </div>
    </div>
  )
}

function FunnelBar({ label, value, total, color }) {
  const pct = total > 0 ? Math.min(100, (value / total) * 100) : 0
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{label}</span>
        <span style={{ fontSize: 12, fontFamily: 'var(--font-display)', fontWeight: 700, color }}>{value}</span>
      </div>
      <div style={{ height: 6, borderRadius: 4, background: 'var(--bg-elevated)', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 4, transition: 'width 0.5s ease' }} />
      </div>
    </div>
  )
}

function EngagementGauge({ score }) {
  const pct = Math.min(100, score)
  const color = pct >= 70 ? '#22c55e' : pct >= 40 ? '#f59e0b' : '#ef4444'
  const label = pct >= 70 ? 'Excellent' : pct >= 40 ? 'Good' : 'Growing'
  return (
    <div style={{ background: 'var(--bg-elevated)', borderRadius: 10, padding: '14px 16px' }}>
      <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>Engagement Score</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ position: 'relative', width: 52, height: 52, flexShrink: 0 }}>
          <svg width="52" height="52" viewBox="0 0 52 52">
            <circle cx="26" cy="26" r="22" fill="none" stroke="var(--border)" strokeWidth="5" />
            <circle cx="26" cy="26" r="22" fill="none" stroke={color} strokeWidth="5"
              strokeDasharray={`${(pct / 100) * 138.2} 138.2`}
              strokeLinecap="round"
              transform="rotate(-90 26 26)" />
          </svg>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 12, color }}>
            {Math.round(pct)}
          </div>
        </div>
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14, color }}>{label}</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>out of 100</div>
        </div>
      </div>
    </div>
  )
}

function AnalyticsPanel({ a, planType, tool }) {
  if (!a) return null

  return (
    <div style={{ paddingTop: 18, borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 18 }}>

      {/* Row 1: core stats */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <MiniStat label="Views" value={a.viewCount.toLocaleString()} color="var(--accent)" />
        <MiniStat label="Upvotes" value={a.upvoteCount} color="#7c6af7" />
        <MiniStat label="Comments" value={a.commentCount} color="#38bdf8" />
        <MiniStat label="Engagement" value={`${a.engagementRate}%`} color="#f59e0b"
          sub="(upvotes+comments)/views" />
        {(planType === 'BASIC' || planType === 'CORE') && <>
          <MiniStat label="Unique Viewers" value={a.uniqueViewers} color="#a78bfa" />
          <MiniStat label="Conversion" value={`${a.conversionRate}%`} color="#34d399"
            sub="upvotes/views" />
          <MiniStat label="Category Rank" value={`#${a.categoryRank}`} color="#f97316"
            sub="by upvotes" />
          <MiniStat label="Views (7d)" value={a.viewsLast7d}
            sub={<TrendBadge value={a.viewsTrend} />}
            color="var(--accent)" />
        </>}
      </div>

      {/* Engagement funnel */}
      <div style={{ background: 'var(--bg-elevated)', borderRadius: 10, padding: '14px 16px' }}>
        <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 12 }}>Engagement Funnel</div>
        <FunnelBar label="Views" value={a.viewCount} total={a.viewCount} color="var(--accent)" />
        <FunnelBar label="Upvotes" value={a.upvoteCount} total={a.viewCount} color="#7c6af7" />
        <FunnelBar label="Comments" value={a.commentCount} total={a.viewCount} color="#38bdf8" />
      </div>

      {/* BASIC+: bar chart */}
      {(planType === 'BASIC' || planType === 'CORE') && a.dailyViews && (
        <div style={{ background: 'var(--bg-elevated)', borderRadius: 10, padding: '14px 16px' }}>
          <BarChart data={a.dailyViews} />
        </div>
      )}

      {/* CORE: engagement score + interested users */}
      {planType === 'CORE' && <>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <div style={{ flex: '0 0 auto' }}>
            <EngagementGauge score={a.engagementScore ?? 0} />
          </div>
          {a.interestedUsers?.length > 0 && (
            <div style={{ flex: 1, minWidth: 200, background: 'var(--bg-elevated)', borderRadius: 10, padding: '14px 16px' }}>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 10 }}>
                Interested Users ({a.interestedUsers.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {a.interestedUsers.slice(0, 5).map((u, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'linear-gradient(135deg,var(--accent),#f97316)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: 10, flexShrink: 0 }}>
                      {(u.name || u.email)[0].toUpperCase()}
                    </div>
                    <span style={{ fontSize: 12, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.name || u.email.split('@')[0]}</span>
                    {u.upvoted && <Chip color="#7c6af7">▲</Chip>}
                    {u.commented && <Chip color="#38bdf8">💬</Chip>}
                  </div>
                ))}
                {a.interestedUsers.length > 5 && (
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>+{a.interestedUsers.length - 5} more in Interested Users tab</div>
                )}
              </div>
            </div>
          )}
        </div>
      </>}

      {/* BASIC+: upvoters */}
      {(planType === 'BASIC' || planType === 'CORE') && a.upvoters?.length > 0 && (
        <div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-display)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
            Upvoters ({a.upvoters.length})
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {a.upvoters.slice(0, 10).map((u, i) => (
              <span key={i} style={{ fontSize: 12, background: 'rgba(124,106,247,0.12)', border: '1px solid rgba(124,106,247,0.25)', borderRadius: 20, padding: '3px 10px', color: '#a78bfa' }}>
                {u.name || u.email.split('@')[0]}
              </span>
            ))}
            {a.upvoters.length > 10 && <span style={{ fontSize: 12, color: 'var(--text-muted)', alignSelf: 'center' }}>+{a.upvoters.length - 10} more</span>}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Section: My Tools ─────────────────────────────────────────────────────────

function ToolsSection({ tools, planType }) {
  const [analytics, setAnalytics] = useState({})
  const [loadingId, setLoadingId] = useState(null)
  const [openId, setOpenId] = useState(null)

  async function loadAnalytics(toolId) {
    setOpenId(prev => prev === toolId ? null : toolId)
    if (analytics[toolId]) return
    setLoadingId(toolId)
    try {
      const r = await api.get(`/tools/${toolId}/analytics`)
      setAnalytics(prev => ({ ...prev, [toolId]: r.data.data }))
    } catch {}
    finally { setLoadingId(null) }
  }

  function exportCSV(tool) {
    const d = analytics[tool.id]
    if (!d) return
    const rows = [
      ['Metric', 'Value'],
      ['Views', d.viewCount],
      ['Upvotes', d.upvoteCount],
      ['Comments', d.commentCount],
      ['Engagement Rate', `${d.engagementRate}%`],
    ]
    if (d.uniqueViewers !== undefined) rows.push(['Unique Viewers', d.uniqueViewers], ['Conversion Rate', `${d.conversionRate}%`], ['Category Rank', d.categoryRank])
    if (d.upvoters?.length) { rows.push(['', ''], ['Upvoters', '']); d.upvoters.forEach(u => rows.push(['', u.email])) }
    if (d.viewers?.length) { rows.push(['', ''], ['Viewers', '']); d.viewers.forEach(u => rows.push(['', u.email])) }
    const csv = rows.map(r => r.join(',')).join('\n')
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([csv], { type: 'text/csv' })), download: `${tool.productName}-analytics.csv` })
    a.click()
  }

  return (
    <div>
      <SectionHeader
        title="My Tools"
        sub={`${tools.length} tool${tools.length !== 1 ? 's' : ''} submitted`}
        action={<Link to="/submit"><button className="btn-primary" style={{ fontSize: 13 }}>+ Submit Tool</button></Link>}
      />

      {tools.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🛠</div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, marginBottom: 16, color: 'var(--text-secondary)' }}>No tools yet</div>
          <Link to="/submit"><button className="btn-primary">Submit Your First Tool</button></Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {tools.map(tool => {
            const a = analytics[tool.id]
            const isOpen = openId === tool.id
            const cat = CATEGORIES.find(c => c.value === tool.category)?.label
            return (
              <div key={tool.id} className="card" style={{ padding: '18px 20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{ width: 42, height: 42, borderRadius: 10, background: tool.logoUrl ? 'transparent' : 'linear-gradient(135deg,var(--accent),#f97316)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden' }}>
                    {tool.logoUrl ? <img src={tool.logoUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ color: 'white', fontWeight: 800, fontSize: 16 }}>{tool.productName[0]}</span>}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <Link to={`/tools/${tool.id}`} style={{ textDecoration: 'none' }}>
                        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14 }}>{tool.productName}</span>
                      </Link>
                      <Chip color={STATUS_COLORS[tool.status]?.color || '#94a3b8'}>{tool.status}</Chip>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                      {cat && <span style={{ marginRight: 8 }}>{cat}</span>}▲ {tool.upvoteCount} · 💬 {tool.commentCount}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    <button className="btn-ghost" style={{ fontSize: 12, background: isOpen ? 'var(--accent-glow)' : undefined, color: isOpen ? 'var(--accent)' : undefined }}
                      onClick={() => loadAnalytics(tool.id)}>
                      {loadingId === tool.id ? '…' : isOpen ? 'Hide ↑' : 'Analytics ↓'}
                    </button>
                    {(planType === 'BASIC' || planType === 'CORE') && isOpen && a && (
                      <button className="btn-ghost" style={{ fontSize: 12 }} onClick={() => exportCSV(tool)}>CSV</button>
                    )}
                    <a href={tool.websiteUrl} target="_blank" rel="noopener noreferrer">
                      <button className="btn-ghost" style={{ fontSize: 12 }}>Visit ↗</button>
                    </a>
                  </div>
                </div>

                {isOpen && <AnalyticsPanel a={a} planType={planType} tool={tool} />}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ── Send Message Modal ────────────────────────────────────────────────────────

function SendMessageModal({ user, toolId, onClose, onSent }) {
  const [content, setContent] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState(null)

  async function submit(e) {
    e.preventDefault()
    if (!content.trim()) return
    setSending(true)
    setError(null)
    try {
      await api.post(`/messages/tool/${toolId}/user/${user.id}`, { content: content.trim() })
      onSent(user.id)
      onClose()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send message')
    } finally {
      setSending(false)
    }
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, padding: 28, width: '100%', maxWidth: 460 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg,var(--accent),#f97316)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, flexShrink: 0 }}>
            {(user.name || user.email)[0].toUpperCase()}
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14 }}>{user.name || user.email.split('@')[0]}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{user.email}</div>
          </div>
          <button className="btn-ghost" style={{ marginLeft: 'auto', fontSize: 18, lineHeight: 1, padding: '2px 8px' }} onClick={onClose}>×</button>
        </div>

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label className="label">Message</label>
            <textarea
              className="input textarea"
              rows={5}
              maxLength={1000}
              placeholder="Share an update, invite them to beta, or say thanks for their interest..."
              value={content}
              onChange={e => setContent(e.target.value)}
              style={{ minHeight: 120 }}
              autoFocus
            />
            <div style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'right', marginTop: 3 }}>{content.length}/1000</div>
          </div>

          {error && (
            <div style={{ padding: '10px 14px', borderRadius: 8, fontSize: 13, background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)' }}>
              {error}
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button type="button" className="btn-ghost" style={{ fontSize: 13 }} onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" style={{ fontSize: 13 }} disabled={sending || !content.trim()}>
              {sending ? 'Sending…' : 'Send Message'}
            </button>
          </div>
        </form>

        <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 12, textAlign: 'center' }}>
          You can only send 1 message per user per tool.
        </p>
      </div>
    </div>
  )
}

// ── Section: Interested Users ─────────────────────────────────────────────────

function InterestedSection({ tools, planType }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [selectedTool, setSelectedTool] = useState(null)
  const [compose, setCompose] = useState(null)
  const [sentTo, setSentTo] = useState({})

  const approved = tools.filter(t => t.status === 'APPROVED')

  useEffect(() => {
    if (approved.length > 0 && !selectedTool) setSelectedTool(approved[0])
  }, [approved.length])

  useEffect(() => {
    if (!selectedTool || planType !== 'CORE') return
    setLoading(true)
    setSentTo({})
    api.get(`/tools/${selectedTool.id}/analytics`)
      .then(r => setData(r.data.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false))
  }, [selectedTool?.id])

  if (planType !== 'CORE') return <CoreGate planType={planType} feature="Interested Users" />

  return (
    <div>
      <SectionHeader
        title="Interested Users"
        sub="People who upvoted or commented on your tools — send them a follow-up (1 per user per tool)"
      />

      {approved.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>
          <p>You need at least one approved tool to see interested users.</p>
        </div>
      ) : (
        <>
          <div style={{ marginBottom: 20 }}>
            <label className="label">Select Tool</label>
            <select className="input" style={{ maxWidth: 340 }} value={selectedTool?.id || ''}
              onChange={e => { setSelectedTool(approved.find(t => t.id === parseInt(e.target.value))); setData(null) }}>
              {approved.map(t => <option key={t.id} value={t.id}>{t.productName}</option>)}
            </select>
          </div>

          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[...Array(4)].map((_, i) => <div key={i} className="shimmer" style={{ height: 64, borderRadius: 10 }} />)}
            </div>
          ) : data?.interestedUsers?.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {data.interestedUsers.map((u, i) => {
                const sent = !!sentTo[u.id]
                return (
                  <div key={i} className="card stagger-item" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'linear-gradient(135deg,var(--accent),#f97316)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, flexShrink: 0 }}>
                      {(u.name || u.email)[0].toUpperCase()}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 14 }}>{u.name || u.email.split('@')[0]}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u.email}</div>
                    </div>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0 }}>
                      {u.upvoted && <Chip color="#7c6af7">▲ Upvoted</Chip>}
                      {u.commented && <Chip color="#38bdf8">💬 Commented</Chip>}
                      {sent ? (
                        <span style={{ fontSize: 12, color: '#22c55e', fontWeight: 700 }}>✓ Sent</span>
                      ) : (
                        <button
                          className="btn-primary"
                          style={{ fontSize: 12, padding: '6px 12px' }}
                          onClick={() => setCompose({ id: u.id, name: u.name, email: u.email })}
                        >
                          Send Message
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
              <p style={{ fontSize: 13 }}>No interested users yet for this tool.</p>
            </div>
          )}
        </>
      )}

      {compose && selectedTool && (
        <SendMessageModal
          user={compose}
          toolId={selectedTool.id}
          onClose={() => setCompose(null)}
          onSent={userId => setSentTo(prev => ({ ...prev, [userId]: true }))}
        />
      )}
    </div>
  )
}

// ── Section: Build in Public ──────────────────────────────────────────────────

function BipSection({ bipPosts, subscription }) {
  const planType = subscription?.effectivePlan || 'FREE'
  const planLimit = planType === 'FREE' ? 1 : planType === 'BASIC' ? '5/mo' : '∞'

  return (
    <div>
      <SectionHeader
        title="Build in Public"
        sub={`Plan limit: ${planLimit} post${planLimit !== '∞' ? 's' : ''}`}
        action={<Link to="/bip"><button className="btn-primary" style={{ fontSize: 13 }}>+ New Post</button></Link>}
      />

      {bipPosts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>📝</div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, marginBottom: 16, color: 'var(--text-secondary)' }}>No posts yet</div>
          <Link to="/bip"><button className="btn-primary">Share Your Journey</button></Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {bipPosts.map(post => (
            <div key={post.id} className="card stagger-item" style={{ padding: '16px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <Chip color="#a78bfa">{post.type}</Chip>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{new Date(post.createdAt).toLocaleDateString()}</span>
                <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text-muted)' }}>🔥 {post.likeCount || 0}</span>
              </div>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{post.content}</p>
              {post.metricLabel && post.metricValue && (
                <div style={{ marginTop: 8, fontSize: 12, color: 'var(--accent)', fontFamily: 'var(--font-display)', fontWeight: 700 }}>
                  {post.metricLabel}: {post.metricValue}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Section: Newsletter ───────────────────────────────────────────────────────

function NewsletterSection() {
  const [stats, setStats] = useState(null)
  const [issues, setIssues] = useState([])
  const [subscribers, setSubscribers] = useState([])
  const [tab, setTab] = useState('compose')
  const [subject, setSubject] = useState('')
  const [content, setContent] = useState('')
  const [sending, setSending] = useState(false)
  const [msg, setMsg] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/newsletter/stats').then(r => setStats(r.data.data)).catch(() => {}),
      api.get('/newsletter/issues').then(r => setIssues(r.data.data || [])).catch(() => {}),
      api.get('/newsletter/subscribers').then(r => setSubscribers(r.data.data || [])).catch(() => {}),
    ]).finally(() => setLoading(false))
  }, [])

  async function sendIssue(e) {
    e.preventDefault()
    if (!subject.trim() || !content.trim()) { setMsg({ type: 'error', text: 'Subject and content are required' }); return }
    setSending(true)
    try {
      const r = await api.post('/newsletter/issues', { subject, content })
      setMsg({ type: 'success', text: r.data.message })
      setSubject(''); setContent('')
      const rIssues = await api.get('/newsletter/issues')
      setIssues(rIssues.data.data || [])
      const rStats = await api.get('/newsletter/stats')
      setStats(rStats.data.data)
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.error || 'Failed to send' })
    } finally { setSending(false) }
  }

  return (
    <div>
      <SectionHeader title="Newsletter" sub="Publish updates to your subscribers" />

      {/* Stats row */}
      {!loading && stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(130px,1fr))', gap: 12, marginBottom: 24 }}>
          <StatCard icon="👥" label="Subscribers" value={stats.subscriberCount} />
          <StatCard icon="📨" label="Issues Sent" value={stats.issueCount} />
          <StatCard icon="📬" label="Avg Open Rate" value={`${stats.avgOpenRate}%`} color="#22c55e" />
          <StatCard icon="💬" label="Mentions" value={stats.totalMentions} color="#f59e0b" />
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, borderBottom: '1px solid var(--border)', marginBottom: 24 }}>
        {[['compose','Compose'], ['issues','Past Issues'], ['subscribers','Subscribers']].map(([v, l]) => (
          <button key={v} className="btn-ghost" onClick={() => setTab(v)} style={{
            padding: '9px 16px', fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 13,
            borderBottom: tab === v ? '2px solid var(--accent)' : '2px solid transparent',
            borderRadius: '6px 6px 0 0',
            color: tab === v ? 'var(--accent)' : 'var(--text-secondary)',
          }}>{l}</button>
        ))}
      </div>

      {tab === 'compose' && (
        <form onSubmit={sendIssue} style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 640 }}>
          {msg && (
            <div style={{ padding: '10px 14px', borderRadius: 8, fontSize: 13, background: msg.type === 'success' ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)', color: msg.type === 'success' ? '#22c55e' : '#ef4444', border: `1px solid ${msg.type === 'success' ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}` }}>
              {msg.text}
            </div>
          )}
          <div>
            <label className="label">Subject</label>
            <input className="input" placeholder="What's the update about?" value={subject} onChange={e => setSubject(e.target.value)} />
          </div>
          <div>
            <label className="label">Content</label>
            <textarea className="input textarea" rows={8} placeholder="Write your update here..." value={content} onChange={e => setContent(e.target.value)} style={{ minHeight: 200 }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <button className="btn-primary ripple-container" type="submit" disabled={sending}>
              {sending ? 'Sending…' : `Send to ${stats?.subscriberCount || 0} subscribers`}
            </button>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{content.length} chars</span>
          </div>
        </form>
      )}

      {tab === 'issues' && (
        issues.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
            <p>No issues sent yet. Compose your first one.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {issues.map(issue => (
              <div key={issue.id} className="card stagger-item" style={{ padding: '18px 20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14 }}>{issue.subject}</span>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{new Date(issue.sentAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                </div>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: 12, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {issue.content}
                </p>
                <div style={{ display: 'flex', gap: 16 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>📩 {issue.recipientCount} sent</span>
                  <span style={{ fontSize: 12, color: '#22c55e' }}>👁 {issue.openRate}% opened</span>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {tab === 'subscribers' && (
        subscribers.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
            <p>No subscribers yet. Keep building in public to attract followers.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {subscribers.map((sub, i) => (
              <div key={sub.id} className="card stagger-item" style={{ padding: '12px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,var(--accent),#f97316)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: 13, flexShrink: 0 }}>
                  {(sub.name || sub.email)[0].toUpperCase()}
                </div>
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 13 }}>{sub.name || sub.email.split('@')[0]}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{sub.email} · Since {new Date(sub.subscribedAt).toLocaleDateString()}</div>
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  )
}

// ── Section: Hall of Fame ─────────────────────────────────────────────────────

function HofSection({ planType }) {
  const [tools, setTools] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (planType !== 'CORE') return
    api.get('/hall-of-fame?limit=20').then(r => setTools(r.data.data || [])).catch(() => {}).finally(() => setLoading(false))
  }, [planType])

  if (planType !== 'CORE') return <CoreGate planType={planType} feature="Hall of Fame" />

  return (
    <div>
      <SectionHeader title="Hall of Fame" sub="Top 20 tools by community upvotes" />
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[...Array(5)].map((_,i) => <div key={i} className="shimmer" style={{ height: 60, borderRadius: 10 }} />)}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {tools.map((t, i) => (
            <div key={t.id} className="card stagger-item" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: i < 3 ? ['linear-gradient(135deg,#f59e0b,#fbbf24)','linear-gradient(135deg,#94a3b8,#cbd5e1)','linear-gradient(135deg,#b45309,#d97706)'][i] : 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: i < 3 ? 16 : 12, fontFamily: 'var(--font-display)', fontWeight: 800, color: i < 3 ? '#1a0d00' : 'var(--text-muted)', flexShrink: 0 }}>
                {i < 3 ? ['🥇','🥈','🥉'][i] : i+1}
              </div>
              <div style={{ width: 34, height: 34, borderRadius: 8, background: 'linear-gradient(135deg,var(--accent),#f97316)', overflow: 'hidden', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {t.logoUrl ? <img src={t.logoUrl} style={{ width:'100%',height:'100%',objectFit:'cover' }} /> : <span style={{ color:'white',fontWeight:800 }}>{t.productName[0]}</span>}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <Link to={`/tools/${t.id}`} style={{ textDecoration: 'none' }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13 }}>{t.productName}</span>
                </Link>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t.tagline}</div>
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, color: '#f59e0b' }}>▲ {t.upvoteCount}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Section: My Plan ──────────────────────────────────────────────────────────

function PlanSection({ subscription }) {
  const planType = subscription?.effectivePlan || 'FREE'
  const plan = PLAN_META[planType] || PLAN_META.FREE

  return (
    <div>
      <SectionHeader title="My Plan" />
      <div className="card" style={{ padding: '28px 24px', marginBottom: 20, border: `1px solid ${plan.color}33` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
          <div style={{ width: 52, height: 52, borderRadius: 14, background: `${plan.color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>{plan.icon}</div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 20, color: plan.color }}>{plan.label} Plan</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              {subscription?.billingCycle === 'MONTHLY' ? 'Monthly recurring' : subscription?.billingCycle === 'YEARLY' ? 'Yearly' : 'Free forever'}
            </div>
          </div>
        </div>

        {subscription?.periodEnd && (
          <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', marginBottom: 20 }}>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>Status</div>
              <Chip color={subscription.subscriptionStatus === 'ACTIVE' ? '#22c55e' : subscription.subscriptionStatus === 'HALTED' ? '#ef4444' : '#94a3b8'}>
                {subscription.subscriptionStatus || 'ACTIVE'}
              </Chip>
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>
                {subscription.billingCycle === 'MONTHLY' ? 'Next billing' : 'Expires'}
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14 }}>
                {new Date(subscription.periodEnd).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </div>
            </div>
          </div>
        )}

        {planType !== 'CORE' && (
          <Link to="/pricing">
            <button className="btn-primary" style={{ fontSize: 13 }}>Upgrade Plan →</button>
          </Link>
        )}
      </div>

      <div className="card" style={{ padding: '20px 24px' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13, marginBottom: 14 }}>Plan Features</div>
        {[
          { label: 'Tool listings', free: '1', basic: '5', core: 'Unlimited' },
          { label: 'Build in Public posts', free: '1 total', basic: '5/month', core: 'Unlimited' },
          { label: 'Analytics', free: 'Counts only', basic: 'Full + CSV', core: 'Advanced' },
          { label: 'Featured on approval', free: '✗', basic: '48h', core: '48h' },
          { label: 'Interested users', free: '✗', basic: '✗', core: '✓' },
          { label: 'Follow-up messages', free: '✗', basic: '✗', core: '✓' },
          { label: 'Hall of Fame', free: '✗', basic: '✗', core: '✓' },
        ].map(f => (
          <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '10px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
            <span style={{ flex: 1, color: 'var(--text-secondary)' }}>{f.label}</span>
            <span style={{ width: 80, textAlign: 'center', color: planType === 'FREE' ? 'var(--text-primary)' : 'var(--text-muted)', fontWeight: planType === 'FREE' ? 700 : 400 }}>{f.free}</span>
            <span style={{ width: 80, textAlign: 'center', color: planType === 'BASIC' ? '#7c6af7' : 'var(--text-muted)', fontWeight: planType === 'BASIC' ? 700 : 400 }}>{f.basic}</span>
            <span style={{ width: 80, textAlign: 'center', color: planType === 'CORE' ? '#f97316' : 'var(--text-muted)', fontWeight: planType === 'CORE' ? 700 : 400 }}>{f.core}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Section: My Profile ───────────────────────────────────────────────────────

function ProfileSection() {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [form, setForm] = useState({})

  useEffect(() => {
    api.get('/profile/me')
      .then(r => { setProfile(r.data.data); setForm(r.data.data) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  function field(key) {
    return { value: form[key] || '', onChange: e => setForm(prev => ({ ...prev, [key]: e.target.value })) }
  }

  async function save(e) {
    e.preventDefault()
    setSaving(true)
    try {
      const r = await api.put('/profile/me', {
        firstname: form.firstname, lastname: form.lastname,
        bio: form.bio, website: form.website,
        avatarUrl: form.avatarUrl, twitterHandle: form.twitterHandle,
      })
      setProfile(r.data.data)
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } catch {}
    finally { setSaving(false) }
  }

  if (loading) return <div className="shimmer" style={{ height: 300, borderRadius: 12 }} />

  return (
    <div>
      <SectionHeader title="My Profile" sub="This info is shown publicly on your tools and BIP posts" />
      <form onSubmit={save} style={{ maxWidth: 560, display: 'flex', flexDirection: 'column', gap: 18 }}>
        {/* Avatar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 4 }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: form.avatarUrl ? 'transparent' : 'linear-gradient(135deg,var(--accent),#f97316)', overflow: 'hidden', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {form.avatarUrl
              ? <img src={form.avatarUrl} style={{ width:'100%',height:'100%',objectFit:'cover' }} />
              : <span style={{ color:'white',fontWeight:800,fontSize:24 }}>{(form.firstname||form.email||'?')[0].toUpperCase()}</span>
            }
          </div>
          <div style={{ flex: 1 }}>
            <label className="label">Avatar URL</label>
            <input className="input" placeholder="https://..." {...field('avatarUrl')} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <label className="label">First Name</label>
            <input className="input" placeholder="Jane" {...field('firstname')} />
          </div>
          <div>
            <label className="label">Last Name</label>
            <input className="input" placeholder="Doe" {...field('lastname')} />
          </div>
        </div>

        <div>
          <label className="label">Bio</label>
          <textarea className="input textarea" rows={3} maxLength={500} placeholder="Building in public. Founder of..." {...field('bio')} />
          <div style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'right', marginTop: 2 }}>{(form.bio||'').length}/500</div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <label className="label">Website</label>
            <input className="input" placeholder="https://yoursite.com" {...field('website')} />
          </div>
          <div>
            <label className="label">Twitter / X</label>
            <input className="input" placeholder="@handle" {...field('twitterHandle')} />
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="btn-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save Profile'}</button>
          {saved && <span style={{ fontSize: 13, color: '#22c55e' }}>✓ Saved</span>}
        </div>
      </form>
    </div>
  )
}

// ── Section: Settings ─────────────────────────────────────────────────────────

function SettingsSection() {
  const { logout } = useAuth()
  const [settings, setSettings] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    api.get('/profile/settings').then(r => setSettings(r.data.data)).catch(() => {}).finally(() => setLoading(false))
  }, [])

  async function save(key, val) {
    const next = { ...settings, [key]: val }
    setSettings(next)
    try {
      await api.put('/profile/settings', next)
      setSaved(true)
      setTimeout(() => setSaved(false), 1500)
    } catch {}
  }

  if (loading) return <div className="shimmer" style={{ height: 200, borderRadius: 12 }} />

  return (
    <div>
      <SectionHeader title="Settings" sub={saved ? '✓ Changes saved automatically' : 'Changes save automatically'} />

      <div className="card" style={{ padding: '20px 24px', maxWidth: 480, marginBottom: 20 }}>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13, marginBottom: 4 }}>Notifications</div>
        <Toggle label="Notify me when someone upvotes my tool" value={settings?.notifyOnUpvote ?? true} onChange={v => save('notifyOnUpvote', v)} />
        <Toggle label="Notify me when someone comments on my tool" value={settings?.notifyOnComment ?? true} onChange={v => save('notifyOnComment', v)} />
        <Toggle label="Notify me when I receive a message" value={settings?.notifyOnMessage ?? true} onChange={v => save('notifyOnMessage', v)} />
      </div>

      <div className="card" style={{ padding: '20px 24px', maxWidth: 480, marginBottom: 20 }}>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13, marginBottom: 4 }}>Privacy</div>
        <Toggle label="Make my profile public" value={settings?.profilePublic ?? true} onChange={v => save('profilePublic', v)} />
      </div>

      <div className="card" style={{ padding: '20px 24px', maxWidth: 480, border: '1px solid rgba(239,68,68,0.2)' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13, color: '#ef4444', marginBottom: 8 }}>Danger Zone</div>
        <button className="btn-ghost" style={{ fontSize: 13, color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, padding: '8px 16px' }} onClick={logout}>
          Sign Out
        </button>
      </div>
    </div>
  )
}

// ── Main Dashboard ────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { user } = useAuth()
  const [section, setSection] = useState('overview')
  const [tools, setTools] = useState([])
  const [bipPosts, setBipPosts] = useState([])
  const [subscription, setSubscription] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const planType = subscription?.effectivePlan || subscription?.planType || 'FREE'

  useEffect(() => {
    Promise.all([
      api.get('/tools/my').then(r => setTools(r.data.data || [])).catch(() => {}),
      api.get('/bip/my').then(r => setBipPosts(r.data.data || [])).catch(() => {}),
      api.get('/subscriptions/my').then(r => setSubscription(r.data.data)).catch(() => {}),
    ]).finally(() => setLoading(false))
  }, [])

  const activeNav = NAV.find(n => n.id === section)

  return (
    <div style={{ display: 'flex', minHeight: 'calc(100vh - 60px)', background: 'var(--bg)' }}>

      {/* ── Sidebar ────────────────────────────────────────────────────────── */}
      <aside style={{
        width: sidebarOpen ? 220 : 60,
        flexShrink: 0,
        background: 'var(--bg-card)',
        borderRight: '1px solid var(--border)',
        display: 'flex', flexDirection: 'column',
        transition: 'width 0.2s ease',
        overflow: 'hidden',
        position: 'sticky', top: 60,
        height: 'calc(100vh - 60px)',
      }}>
        {/* Sidebar header */}
        <div style={{ padding: '16px 14px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {sidebarOpen && (
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Dashboard</span>
          )}
          <button className="btn-ghost" style={{ padding: '4px 6px', fontSize: 16, lineHeight: 1 }} onClick={() => setSidebarOpen(o => !o)}>
            {sidebarOpen ? '←' : '→'}
          </button>
        </div>

        {/* User avatar */}
        {sidebarOpen && (
          <div style={{ padding: '14px 14px 10px', borderBottom: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,var(--accent),#f97316)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: 13, flexShrink: 0 }}>
                {(user?.email||'?')[0].toUpperCase()}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.email?.split('@')[0]}</div>
                <Chip color={PLAN_META[planType]?.color || '#94a3b8'}>{planType}</Chip>
              </div>
            </div>
          </div>
        )}

        {/* Nav items */}
        <nav style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
          {NAV.map(item => {
            const active = section === item.id
            const locked = item.core && planType !== 'CORE'
            return (
              <button
                key={item.id}
                onClick={() => setSection(item.id)}
                style={{
                  width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                  padding: sidebarOpen ? '10px 14px' : '10px', justifyContent: sidebarOpen ? 'flex-start' : 'center',
                  background: active ? 'var(--accent-glow)' : 'transparent',
                  border: 'none', cursor: 'pointer',
                  color: active ? 'var(--accent)' : locked ? 'var(--text-muted)' : 'var(--text-secondary)',
                  borderLeft: active ? '2px solid var(--accent)' : '2px solid transparent',
                  transition: 'all 0.15s',
                  fontSize: 18,
                }}
                title={!sidebarOpen ? item.label : undefined}
              >
                <span style={{ flexShrink: 0, fontSize: 16 }}>{item.icon}</span>
                {sidebarOpen && (
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 13, whiteSpace: 'nowrap' }}>
                    {item.label}
                    {locked && <span style={{ marginLeft: 4, fontSize: 10 }}>🔒</span>}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        {/* Admin link */}
        {user?.role === 'ADMIN' && sidebarOpen && (
          <div style={{ padding: '10px 14px', borderTop: '1px solid var(--border)' }}>
            <Link to="/admin" style={{ textDecoration: 'none' }}>
              <button className="btn-ghost" style={{ width: '100%', fontSize: 12, justifyContent: 'flex-start', color: '#f59e0b', padding: '8px 10px', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 8 }}>
                ⚡ Admin Panel
              </button>
            </Link>
          </div>
        )}
      </aside>

      {/* ── Main content ───────────────────────────────────────────────────── */}
      <main style={{ flex: 1, minWidth: 0, padding: '32px 36px 80px', overflowY: 'auto' }}>
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[...Array(4)].map((_,i) => <div key={i} className="shimmer" style={{ height: 80, borderRadius: 12 }} />)}
          </div>
        ) : (
          <div className="page-enter">
            {section === 'overview'    && <OverviewSection tools={tools} subscription={subscription} bipPosts={bipPosts} />}
            {section === 'tools'       && <ToolsSection tools={tools} planType={planType} />}
            {section === 'interested'  && <InterestedSection tools={tools} planType={planType} />}
            {section === 'bip'         && <BipSection bipPosts={bipPosts} subscription={subscription} />}
            {section === 'newsletter'  && <NewsletterSection />}
            {section === 'hof'         && <HofSection planType={planType} />}
            {section === 'plan'        && <PlanSection subscription={subscription} />}
            {section === 'profile'     && <ProfileSection />}
            {section === 'settings'    && <SettingsSection />}
          </div>
        )}
      </main>
    </div>
  )
}
