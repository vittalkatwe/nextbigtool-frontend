import { useState, useEffect } from 'react'
import api from '../services/api'
import { useAuth } from '../hooks/useAuth'
import { Link } from 'react-router-dom'

const POST_TYPES = [
  { value: 'LAUNCH',    label: '🚀 Launch',     cls: 'bip-launch' },
  { value: 'MILESTONE', label: '🏆 Milestone',  cls: 'bip-milestone' },
  { value: 'REVENUE',   label: '💰 Revenue',    cls: 'bip-revenue' },
  { value: 'USERS',     label: '👥 Users',      cls: 'bip-users' },
  { value: 'UPDATE',    label: '📝 Update',     cls: 'bip-update' },
  { value: 'WIN',       label: '🎉 Win',        cls: 'bip-win' },
  { value: 'CHALLENGE', label: '🔥 Challenge',  cls: 'bip-challenge' },
  { value: 'QUESTION',  label: '❓ Question',   cls: 'bip-question' },
]

function typeOf(val) {
  return POST_TYPES.find(t => t.value === val) || POST_TYPES[4]
}

function PostCard({ post, onLike }) {
  const type = typeOf(post.type)
  return (
    <div className={`card-glow stagger-item ${type.cls}`} style={{
      padding: '22px 24px',
      background: `var(--bip-bg, var(--bg-card))`,
      borderColor: `var(--bip-color, var(--border))`,
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
        <div style={{
          width: 38, height: 38, borderRadius: '50%',
          background: `linear-gradient(135deg, var(--bip-color, var(--accent)), transparent)`,
          border: `2px solid var(--bip-color, var(--border))`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 16, fontWeight: 700, color: 'var(--bip-color, var(--text-secondary))',
          flexShrink: 0,
        }}>
          {post.userFirstname ? post.userFirstname[0].toUpperCase() : post.userEmail?.[0]?.toUpperCase() || '?'}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>
              {post.userFirstname || post.userEmail?.split('@')[0] || 'Builder'}
            </span>
            <span style={{
              fontSize: 10, fontFamily: 'var(--font-display)', fontWeight: 700,
              textTransform: 'uppercase', letterSpacing: '0.06em',
              background: `var(--bip-bg, var(--bg-elevated))`,
              color: `var(--bip-color, var(--text-muted))`,
              border: `1px solid var(--bip-color, var(--border))`,
              borderRadius: 20, padding: '2px 8px',
            }}>{type.label}</span>
            {post.toolName && (
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>· {post.toolName}</span>
            )}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>
            {new Date(post.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </div>
        </div>
      </div>

      {/* Content */}
      <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 14, whiteSpace: 'pre-wrap' }}>
        {post.content}
      </p>

      {/* Metric pill */}
      {post.metricLabel && post.metricValue && (
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: `var(--bip-bg, var(--bg-elevated))`,
          border: `1px solid var(--bip-color, var(--border))`,
          borderRadius: 20, padding: '6px 14px', marginBottom: 14,
        }}>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-display)', fontWeight: 600 }}>
            {post.metricLabel}
          </span>
          <span style={{ fontSize: 15, fontFamily: 'var(--font-display)', fontWeight: 800, color: `var(--bip-color, var(--accent))` }}>
            {post.metricValue}
          </span>
        </div>
      )}

      {/* Footer */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <button
          onClick={() => onLike(post.id)}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: post.liked ? `var(--bip-bg, var(--accent-glow))` : 'transparent',
            border: `1px solid ${post.liked ? 'var(--bip-color, var(--accent))' : 'var(--border)'}`,
            borderRadius: 20, padding: '5px 12px', cursor: 'pointer',
            fontSize: 13, color: post.liked ? `var(--bip-color, var(--accent))` : 'var(--text-muted)',
            transition: 'all 0.2s',
          }}
        >
          🔥 {post.likeCount || 0}
        </button>
      </div>
    </div>
  )
}

function CreatePostModal({ onClose, onCreated, myTools }) {
  const [type, setType] = useState('UPDATE')
  const [content, setContent] = useState('')
  const [metricLabel, setMetricLabel] = useState('')
  const [metricValue, setMetricValue] = useState('')
  const [toolId, setToolId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    if (!content.trim()) { setError('Content is required'); return }
    setLoading(true)
    try {
      await api.post('/bip', { type, content, metricLabel: metricLabel || null, metricValue: metricValue || null, toolId: toolId || null })
      onCreated()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to post')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 200,
      background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="card" style={{ width: '100%', maxWidth: 520, padding: 28, animation: 'fadeUp 0.25s ease both' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18 }}>Share your progress</h3>
          <button className="btn-ghost" onClick={onClose} style={{ padding: '4px 8px' }}>✕</button>
        </div>

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Type selector */}
          <div>
            <label className="label">Post Type</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {POST_TYPES.map(t => (
                <button
                  key={t.value} type="button"
                  onClick={() => setType(t.value)}
                  style={{
                    padding: '5px 12px', borderRadius: 20, fontSize: 12,
                    fontFamily: 'var(--font-display)', fontWeight: 600, cursor: 'pointer',
                    border: `1px solid ${type === t.value ? 'var(--accent)' : 'var(--border)'}`,
                    background: type === t.value ? 'var(--accent-glow)' : 'var(--bg-elevated)',
                    color: type === t.value ? '#a78bfa' : 'var(--text-secondary)',
                    transition: 'all 0.15s',
                  }}
                >{t.label}</button>
              ))}
            </div>
          </div>

          <div>
            <label className="label">What's happening?</label>
            <textarea
              className="input textarea"
              rows={4}
              placeholder="Share a milestone, challenge, launch or any progress..."
              value={content}
              onChange={e => setContent(e.target.value)}
              maxLength={1000}
            />
            <div style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'right', marginTop: 3 }}>{content.length}/1000</div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label className="label">Metric Label (optional)</label>
              <input className="input" placeholder="e.g. MRR" value={metricLabel} onChange={e => setMetricLabel(e.target.value)} />
            </div>
            <div>
              <label className="label">Metric Value</label>
              <input className="input" placeholder="e.g. $2,400" value={metricValue} onChange={e => setMetricValue(e.target.value)} />
            </div>
          </div>

          {myTools.length > 0 && (
            <div>
              <label className="label">Link to Tool (optional)</label>
              <select className="input" value={toolId} onChange={e => setToolId(e.target.value)}>
                <option value="">— None —</option>
                {myTools.map(t => <option key={t.id} value={t.id}>{t.productName}</option>)}
              </select>
            </div>
          )}

          {error && <p className="error-text">{error}</p>}

          <button className="btn-primary ripple-container" type="submit" disabled={loading} style={{ marginTop: 4 }}>
            {loading ? 'Posting…' : 'Post Update'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default function BuildInPublicPage() {
  const { user } = useAuth()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [hasMore, setHasMore] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [myTools, setMyTools] = useState([])
  const [filter, setFilter] = useState('ALL')

  useEffect(() => {
    loadPosts(0)
    if (user) api.get('/tools/my').then(r => setMyTools(r.data.data || [])).catch(() => {})
  }, [user])

  async function loadPosts(p) {
    setLoading(true)
    try {
      const r = await api.get(`/bip/feed?page=${p}&size=20`)
      const newPosts = r.data.data || []
      if (p === 0) setPosts(newPosts)
      else setPosts(prev => [...prev, ...newPosts])
      setHasMore(newPosts.length === 20)
      setPage(p)
    } catch {
      setPosts([])
    } finally {
      setLoading(false)
    }
  }

  async function handleLike(postId) {
    if (!user) return
    try {
      const r = await api.post(`/bip/${postId}/like`)
      setPosts(prev => prev.map(p =>
        p.id === postId ? { ...p, liked: r.data.liked, likeCount: r.data.count } : p
      ))
    } catch {}
  }

  function handleCreated() {
    setShowModal(false)
    loadPosts(0)
  }

  const filtered = filter === 'ALL' ? posts : posts.filter(p => p.type === filter)

  return (
    <div className="page-enter" style={{ maxWidth: 720, margin: '0 auto', padding: '48px 24px 80px' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 48 }}>
        <div className="badge accent" style={{ marginBottom: 16 }}>🏗️ Build in Public</div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(28px,5vw,44px)', letterSpacing: '-0.03em', marginBottom: 12 }}>
          Ship. Share. <span className="text-gradient">Inspire.</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 15, maxWidth: 420, margin: '0 auto 28px' }}>
          Follow the journeys of builders shipping in public. Share your wins, challenges, and milestones.
        </p>
        {user ? (
          <button className="btn-primary ripple-container" style={{ padding: '12px 28px', fontSize: 14 }} onClick={() => setShowModal(true)}>
            + Share Update
          </button>
        ) : (
          <Link to="/login">
            <button className="btn-primary" style={{ padding: '12px 28px', fontSize: 14 }}>Sign in to post</button>
          </Link>
        )}
      </div>

      {/* Type filter */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 28, justifyContent: 'center' }}>
        <button
          onClick={() => setFilter('ALL')}
          style={{
            padding: '5px 14px', borderRadius: 20, fontSize: 12,
            fontFamily: 'var(--font-display)', fontWeight: 600, cursor: 'pointer',
            border: `1px solid ${filter === 'ALL' ? 'var(--accent)' : 'var(--border)'}`,
            background: filter === 'ALL' ? 'var(--accent-glow)' : 'var(--bg-elevated)',
            color: filter === 'ALL' ? '#a78bfa' : 'var(--text-secondary)',
          }}
        >All</button>
        {POST_TYPES.map(t => (
          <button
            key={t.value}
            onClick={() => setFilter(t.value)}
            style={{
              padding: '5px 14px', borderRadius: 20, fontSize: 12,
              fontFamily: 'var(--font-display)', fontWeight: 600, cursor: 'pointer',
              border: `1px solid ${filter === t.value ? 'var(--accent)' : 'var(--border)'}`,
              background: filter === t.value ? 'var(--accent-glow)' : 'var(--bg-elevated)',
              color: filter === t.value ? '#a78bfa' : 'var(--text-secondary)',
            }}
          >{t.label}</button>
        ))}
      </div>

      {/* Feed */}
      {loading && posts.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card shimmer" style={{ height: 140, borderRadius: 12 }} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
          <p style={{ fontSize: 40, marginBottom: 12 }}>🏗️</p>
          <p style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>No posts yet</p>
          <p style={{ fontSize: 13 }}>Be the first to share your journey!</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {filtered.map(post => (
            <PostCard key={post.id} post={post} onLike={handleLike} />
          ))}
        </div>
      )}

      {hasMore && !loading && (
        <div style={{ textAlign: 'center', marginTop: 32 }}>
          <button className="btn-secondary" onClick={() => loadPosts(page + 1)}>Load more</button>
        </div>
      )}

      {showModal && (
        <CreatePostModal
          onClose={() => setShowModal(false)}
          onCreated={handleCreated}
          myTools={myTools}
        />
      )}
    </div>
  )
}
