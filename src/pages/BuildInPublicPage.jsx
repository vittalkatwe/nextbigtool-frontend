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

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

function CommentThread({ comments, postId, onUpdate }) {
  const { user } = useAuth()
  const [replyingTo, setReplyingTo] = useState(null)
  const [replyText, setReplyText] = useState('')
  const [loading, setLoading] = useState(false)

  const roots = comments.filter(c => c.parentId === null)

  async function submitReply(parentId) {
    if (!replyText.trim()) return
    setLoading(true)
    try {
      await api.post(`/bip/${postId}/comments/${parentId}/replies`, { content: replyText })
      setReplyText('')
      setReplyingTo(null)
      onUpdate()
    } catch (e) {} finally { setLoading(false) }
  }

  async function toggleLike(commentId) {
    if (!user) return
    try {
      await api.post(`/bip/comments/${commentId}/like`)
      onUpdate()
    } catch (e) {}
  }

  function renderComment(c) {
    const replies = comments.filter(r => r.parentId === c.id)
    return (
      <div key={c.id} style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 10 }}>
          <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), #f97316)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 12, flexShrink: 0 }}>
            {(c.userFirstname || c.userEmail)?.[0]?.toUpperCase()}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 13 }}>{c.userFirstname || c.userEmail?.split('@')[0]}</span>
              <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>{timeAgo(c.createdAt)}</span>
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 8 }}>{c.content}</p>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <button className="btn-ghost" style={{ fontSize: 12, padding: '3px 7px', color: c.liked ? 'var(--accent)' : 'var(--text-muted)' }}
                onClick={() => toggleLike(c.id)}>
                ▲ {c.likeCount > 0 ? c.likeCount : ''}
              </button>
              {user && (
                <button className="btn-ghost" style={{ fontSize: 12, padding: '3px 7px', color: 'var(--text-muted)' }}
                  onClick={() => setReplyingTo(replyingTo === c.id ? null : c.id)}>
                  Reply
                </button>
              )}
            </div>
            {replyingTo === c.id && (
              <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
                <input className="input" style={{ flex: 1, fontSize: 13 }} placeholder="Write a reply…"
                  value={replyText} onChange={e => setReplyText(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && submitReply(c.id)} />
                <button className="btn-primary" style={{ fontSize: 12 }} disabled={loading} onClick={() => submitReply(c.id)}>
                  {loading ? '…' : 'Reply'}
                </button>
                <button className="btn-ghost" style={{ fontSize: 12 }} onClick={() => setReplyingTo(null)}>Cancel</button>
              </div>
            )}
            {replies.length > 0 && (
              <div style={{ marginTop: 10, paddingLeft: 14, borderLeft: '2px solid var(--border)' }}>
                {replies.map(r => renderComment(r))}
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  return <div>{roots.map(c => renderComment(c))}</div>
}

function PostExpandedModal({ post, onClose, onLike }) {
  const { user } = useAuth()
  const type = typeOf(post.type)
  const [comments, setComments] = useState([])
  const [commentText, setCommentText] = useState('')
  const [posting, setPosting] = useState(false)
  const [loadingComments, setLoadingComments] = useState(true)

  useEffect(() => { loadComments() }, [post.id])

  async function loadComments() {
    setLoadingComments(true)
    try {
      const r = await api.get(`/bip/${post.id}/comments`)
      setComments(r.data.data || [])
    } catch {} finally { setLoadingComments(false) }
  }

  async function postComment() {
    if (!commentText.trim() || !user) return
    setPosting(true)
    try {
      await api.post(`/bip/${post.id}/comments`, { content: commentText })
      setCommentText('')
      loadComments()
    } catch {} finally { setPosting(false) }
  }

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 200,
        background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
      }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="card" style={{ width: '100%', maxWidth: 600, padding: 28, animation: 'fadeUp 0.25s ease both', maxHeight: '88vh', overflowY: 'auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 38, height: 38, borderRadius: '50%', background: `linear-gradient(135deg, var(--bip-color, var(--accent)), transparent)`, border: `2px solid var(--bip-color, var(--border))`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 700, color: 'var(--bip-color, var(--text-secondary))', flexShrink: 0 }}>
              {post.userFirstname ? post.userFirstname[0].toUpperCase() : post.userEmail?.[0]?.toUpperCase() || '?'}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>
                  {post.userFirstname || post.userEmail?.split('@')[0] || 'Builder'}
                </span>
                <span style={{ fontSize: 10, fontFamily: 'var(--font-display)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', background: 'var(--bg-elevated)', color: 'var(--text-muted)', border: '1px solid var(--border)', borderRadius: 20, padding: '2px 8px' }}>{type.label}</span>
                {post.toolName && post.toolId && (
                  <Link to={`/tools/${post.toolId}`} onClick={onClose} style={{ textDecoration: 'none' }}>
                    <span style={{ fontSize: 11, color: 'var(--accent)', fontWeight: 600 }}>· {post.toolName} ↗</span>
                  </Link>
                )}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>
                {new Date(post.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </div>
            </div>
          </div>
          <button className="btn-ghost" onClick={onClose} style={{ padding: '4px 8px', flexShrink: 0 }}>✕</button>
        </div>

        {/* Title */}
        {post.title && (
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, color: 'var(--text-primary)', marginBottom: 10 }}>
            {post.title}
          </h3>
        )}

        {/* Description */}
        {post.content && (
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 14, whiteSpace: 'pre-wrap' }}>
            {post.content}
          </p>
        )}

        {/* Metric pill */}
        {post.metricLabel && post.metricValue && (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 20, padding: '6px 14px', marginBottom: 14 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-display)', fontWeight: 600 }}>{post.metricLabel}</span>
            <span style={{ fontSize: 15, fontFamily: 'var(--font-display)', fontWeight: 800, color: 'var(--accent)' }}>{post.metricValue}</span>
          </div>
        )}

        {/* Like */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24, paddingBottom: 20, borderBottom: '1px solid var(--border)' }}>
          <button
            onClick={() => onLike(post.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: post.liked ? 'var(--accent-glow)' : 'transparent',
              border: `1px solid ${post.liked ? 'var(--accent)' : 'var(--border)'}`,
              borderRadius: 20, padding: '5px 12px', cursor: 'pointer',
              fontSize: 13, color: post.liked ? 'var(--accent)' : 'var(--text-muted)',
              transition: 'all 0.2s',
            }}
          >
            🔥 {post.likeCount || 0}
          </button>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{comments.length} comment{comments.length !== 1 ? 's' : ''}</span>
        </div>

        {/* Comments */}
        <h4 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, marginBottom: 16 }}>
          Comments
        </h4>

        {user ? (
          <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), #f97316)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 13, flexShrink: 0 }}>
              {user.email?.[0]?.toUpperCase()}
            </div>
            <div style={{ flex: 1, display: 'flex', gap: 8 }}>
              <textarea className="input textarea" style={{ flex: 1, fontSize: 13, minHeight: 64, resize: 'vertical' }}
                placeholder="Write a comment…"
                value={commentText} onChange={e => setCommentText(e.target.value)} />
              <button className="btn-primary" style={{ alignSelf: 'flex-end', fontSize: 12 }} disabled={posting || !commentText.trim()} onClick={postComment}>
                {posting ? '…' : 'Post'}
              </button>
            </div>
          </div>
        ) : (
          <div style={{ marginBottom: 20, padding: '14px 18px', background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 10, fontSize: 13, color: 'var(--text-secondary)' }}>
            <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>Sign in</Link> to comment.
          </div>
        )}

        {loadingComments ? (
          <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>Loading comments…</div>
        ) : comments.length > 0 ? (
          <CommentThread comments={comments} postId={post.id} onUpdate={loadComments} />
        ) : (
          <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text-muted)', fontSize: 13 }}>
            No comments yet. Be the first!
          </div>
        )}
      </div>
    </div>
  )
}

function PostCard({ post, onLike, onExpand }) {
  const type = typeOf(post.type)
  return (
    <div
      className={`card hover-lift stagger-item ${type.cls}`}
      style={{
        padding: '18px 20px',
        background: 'var(--bip-bg, var(--bg-card))',
        borderColor: 'var(--bip-color, var(--border))',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        cursor: 'pointer',
      }}
      onClick={() => onExpand(post)}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
        <div style={{
          width: 34, height: 34, borderRadius: '50%',
          background: `linear-gradient(135deg, var(--bip-color, var(--accent)), transparent)`,
          border: `2px solid var(--bip-color, var(--border))`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 14, fontWeight: 700, color: 'var(--bip-color, var(--text-secondary))',
          flexShrink: 0,
        }}>
          {post.userFirstname ? post.userFirstname[0].toUpperCase() : post.userEmail?.[0]?.toUpperCase() || '?'}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>
            {post.userFirstname || post.userEmail?.split('@')[0] || 'Builder'}
          </span>
          <span style={{ marginLeft: 8, fontSize: 10, fontFamily: 'var(--font-display)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', background: 'var(--bg-elevated)', color: 'var(--text-muted)', border: '1px solid var(--border)', borderRadius: 20, padding: '1px 6px' }}>{type.label}</span>
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', flexShrink: 0 }}>
          {new Date(post.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </div>
      </div>

      {post.title && (
        <p style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 14, color: 'var(--text-primary)', lineHeight: 1.4, marginBottom: 10, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {post.title}
        </p>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button
          onClick={e => { e.stopPropagation(); onLike(post.id) }}
          style={{
            display: 'flex', alignItems: 'center', gap: 5,
            background: post.liked ? 'var(--bip-bg, var(--accent-glow))' : 'transparent',
            border: `1px solid ${post.liked ? 'var(--bip-color, var(--accent))' : 'var(--border)'}`,
            borderRadius: 20, padding: '4px 10px', cursor: 'pointer',
            fontSize: 12, color: post.liked ? 'var(--bip-color, var(--accent))' : 'var(--text-muted)',
            transition: 'all 0.2s',
          }}
        >
          🔥 {post.likeCount || 0}
        </button>
        {post.commentCount > 0 && (
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>💬 {post.commentCount}</span>
        )}
      </div>
    </div>
  )
}

function CreatePostModal({ onClose, onCreated, myTools }) {
  const [type, setType] = useState('UPDATE')
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [metricLabel, setMetricLabel] = useState('')
  const [metricValue, setMetricValue] = useState('')
  const [toolId, setToolId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    if (!title.trim()) { setError('Title is required'); return }
    setLoading(true)
    try {
      await api.post('/bip', { type, title, content, metricLabel: metricLabel || null, metricValue: metricValue || null, toolId: toolId || null })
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
      <div className="card" style={{ width: '100%', maxWidth: 520, padding: 28, animation: 'fadeUp 0.25s ease both', maxHeight: '90vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18 }}>Share your progress</h3>
          <button className="btn-ghost" onClick={onClose} style={{ padding: '4px 8px' }}>✕</button>
        </div>

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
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
            <label className="label">Title <span style={{ color: 'var(--error)' }}>*</span></label>
            <input
              className="input"
              placeholder="e.g. Just hit $1k MRR!"
              value={title}
              onChange={e => setTitle(e.target.value)}
              maxLength={160}
            />
            <div style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'right', marginTop: 3 }}>{title.length}/160</div>
          </div>

          <div>
            <label className="label">Description (optional)</label>
            <textarea
              className="input textarea"
              rows={4}
              placeholder="Share more details about your progress..."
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
  const [expandedPost, setExpandedPost] = useState(null)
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
      if (expandedPost?.id === postId) {
        setExpandedPost(prev => ({ ...prev, liked: r.data.liked, likeCount: r.data.count }))
      }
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card shimmer" style={{ height: 100, borderRadius: 12 }} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
          <p style={{ fontSize: 40, marginBottom: 12 }}>🏗️</p>
          <p style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>No posts yet</p>
          <p style={{ fontSize: 13 }}>Be the first to share your journey!</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map(post => (
            <PostCard key={post.id} post={post} onLike={handleLike} onExpand={setExpandedPost} />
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

      {expandedPost && (
        <PostExpandedModal
          post={expandedPost}
          onClose={() => setExpandedPost(null)}
          onLike={handleLike}
        />
      )}
    </div>
  )
}
