import { useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../hooks/useAuth'
import { CATEGORIES } from '../lib/constants'

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

function CommentThread({ comments, toolId, onUpdate, depth = 0 }) {
  const { user } = useAuth()
  const [replyingTo, setReplyingTo] = useState(null)
  const [replyText, setReplyText] = useState('')
  const [loading, setLoading] = useState(false)

  const roots = comments.filter(c => c.parentId === null)

  async function submitReply(parentId) {
    if (!replyText.trim()) return
    setLoading(true)
    try {
      await api.post(`/tools/${toolId}/comments/${parentId}/replies`, { content: replyText })
      setReplyText('')
      setReplyingTo(null)
      onUpdate()
    } catch (e) {} finally { setLoading(false) }
  }

  async function toggleLike(commentId) {
    if (!user) return
    try {
      await api.post(`/tools/${toolId}/comments/${commentId}/like`)
      onUpdate()
    } catch (e) {}
  }

  function renderComment(c) {
    const replies = comments.filter(r => r.parentId === c.id)
    return (
      <div key={c.id} style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 12 }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), #f97316)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 13, flexShrink: 0 }}>
            {(c.userFirstname || c.userEmail)?.[0]?.toUpperCase()}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 13 }}>{c.userFirstname || c.userEmail.split('@')[0]}</span>
              <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>{timeAgo(c.createdAt)}</span>
            </div>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 8 }}>{c.content}</p>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
              <button className="btn-ghost" style={{ fontSize: 12, padding: '4px 8px', color: c.liked ? 'var(--accent)' : 'var(--text-muted)' }}
                onClick={() => toggleLike(c.id)}>
                ▲ {c.likeCount > 0 ? c.likeCount : ''}
              </button>
              {user && (
                <button className="btn-ghost" style={{ fontSize: 12, padding: '4px 8px', color: 'var(--text-muted)' }}
                  onClick={() => setReplyingTo(replyingTo === c.id ? null : c.id)}>
                  Reply
                </button>
              )}
            </div>
            {replyingTo === c.id && (
              <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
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
              <div style={{ marginTop: 12, paddingLeft: 16, borderLeft: '2px solid var(--border)' }}>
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

export default function ToolDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const [tool, setTool] = useState(null)
  const [upvote, setUpvote] = useState({ count: 0, upvoted: false })
  const [comments, setComments] = useState([])
  const [commentText, setCommentText] = useState('')
  const [activeScreenshot, setActiveScreenshot] = useState(0)
  const [loading, setLoading] = useState(true)
  const [posting, setPosting] = useState(false)

  useEffect(() => { loadAll() }, [id])

  async function loadAll() {
    setLoading(true)
    try {
      const [toolRes, upvoteRes, commentsRes] = await Promise.all([
        api.get(`/tools/${id}`),
        api.get(`/tools/${id}/upvote/count`),
        api.get(`/tools/${id}/comments`),
      ])
      setTool(toolRes.data.data)
      setUpvote({ count: upvoteRes.data.count, upvoted: upvoteRes.data.upvoted })
      setComments(commentsRes.data.data || [])
    } catch (e) {} finally { setLoading(false) }
  }

  async function toggleUpvote() {
    if (!user) return
    try {
      const res = await api.post(`/tools/${id}/upvote`)
      setUpvote({ count: res.data.count, upvoted: res.data.upvoted })
    } catch (e) {}
  }

  async function postComment() {
    if (!commentText.trim() || !user) return
    setPosting(true)
    try {
      await api.post(`/tools/${id}/comments`, { content: commentText })
      setCommentText('')
      loadAll()
    } catch (e) {} finally { setPosting(false) }
  }

  if (loading) return <div style={{ textAlign: 'center', padding: '80px 24px', color: 'var(--text-muted)' }}>Loading…</div>
  if (!tool) return <div style={{ textAlign: 'center', padding: '80px 24px', color: 'var(--text-muted)' }}>Tool not found</div>

  const cat = CATEGORIES.find(c => c.value === tool.category)?.label

  return (
    <div className="page-enter" style={{ maxWidth: 840, margin: '0 auto', padding: '48px 24px 80px' }}>
      {/* Header */}
      <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start', marginBottom: 32 }}>
        {tool.logoUrl ? (
          <img src={tool.logoUrl} alt={tool.productName} style={{ width: 64, height: 64, borderRadius: 12, objectFit: 'cover', flexShrink: 0 }} />
        ) : (
          <div style={{ width: 64, height: 64, borderRadius: 12, background: 'linear-gradient(135deg, var(--accent), #f97316)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 28, flexShrink: 0 }}>
            {tool.productName?.[0]}
          </div>
        )}
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 4 }}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 26, margin: 0 }}>{tool.productName}</h1>
            {cat && <span className="badge" style={{ fontSize: 10 }}>{cat}</span>}
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: 15, marginBottom: 12 }}>{tool.tagline}</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <a href={tool.websiteUrl} target="_blank" rel="noopener noreferrer">
              <button className="btn-primary" style={{ fontSize: 13 }}>Visit Website ↗</button>
            </a>
            <button className="btn-secondary" style={{ fontSize: 13, color: upvote.upvoted ? 'var(--accent)' : undefined }}
              onClick={toggleUpvote}>
              ▲ {upvote.count} Upvote{upvote.count !== 1 ? 's' : ''}
            </button>
          </div>
        </div>
      </div>

      {/* Video */}
      {tool.videoUrl && (
        <div className="card" style={{ marginBottom: 24, overflow: 'hidden', padding: 0, aspectRatio: '16/9' }}>
          {tool.videoUrl.includes('youtube') || tool.videoUrl.includes('youtu.be') ? (
            <iframe src={tool.videoUrl.replace('watch?v=', 'embed/')} style={{ width: '100%', height: '100%', border: 0 }} allowFullScreen title="Product video" />
          ) : tool.videoUrl.includes('vimeo') ? (
            <iframe src={tool.videoUrl.replace('vimeo.com/', 'player.vimeo.com/video/')} style={{ width: '100%', height: '100%', border: 0 }} allowFullScreen title="Product video" />
          ) : (
            <video src={tool.videoUrl} controls style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          )}
        </div>
      )}

      {/* Screenshots */}
      {tool.screenshots?.length > 0 && (
        <div style={{ marginBottom: 32 }}>
          <img src={tool.screenshots[activeScreenshot]} alt="Screenshot" style={{ width: '100%', borderRadius: 12, border: '1px solid var(--border)', marginBottom: 12 }} />
          {tool.screenshots.length > 1 && (
            <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
              {tool.screenshots.map((s, i) => (
                <img key={i} src={s} alt={`Screenshot ${i+1}`} onClick={() => setActiveScreenshot(i)}
                  style={{ width: 80, height: 52, objectFit: 'cover', borderRadius: 6, border: `2px solid ${i === activeScreenshot ? 'var(--accent)' : 'var(--border)'}`, cursor: 'pointer', flexShrink: 0 }} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Description */}
      <div className="card" style={{ padding: '24px 28px', marginBottom: 24 }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 17, marginBottom: 12 }}>About</h2>
        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{tool.description}</p>
      </div>

      {/* Meta */}
      {(tool.platforms?.length > 0 || tool.targetAudiences?.length > 0 || tool.discountCode) && (
        <div className="card" style={{ padding: '24px 28px', marginBottom: 32 }}>
          {tool.platforms?.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 8 }}>Platforms</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {tool.platforms.map(p => <span key={p} className="badge" style={{ fontSize: 11 }}>{p.replace('_', ' ')}</span>)}
              </div>
            </div>
          )}
          {tool.discountCode && (
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 8 }}>Discount</div>
              <code style={{ background: 'rgba(99,102,241,0.1)', color: 'var(--accent)', padding: '4px 10px', borderRadius: 6, fontSize: 13, fontWeight: 700 }}>{tool.discountCode}</code>
            </div>
          )}
        </div>
      )}

      {/* Comments */}
      <div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 20, marginBottom: 20 }}>
          {comments.length} Comment{comments.length !== 1 ? 's' : ''}
        </h2>

        {user ? (
          <div style={{ display: 'flex', gap: 12, marginBottom: 28 }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), #f97316)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 14, flexShrink: 0 }}>
              {user.email?.[0]?.toUpperCase()}
            </div>
            <div style={{ flex: 1, display: 'flex', gap: 8 }}>
              <textarea className="input textarea" style={{ flex: 1, fontSize: 14, minHeight: 72, resize: 'vertical' }}
                placeholder="Share your thoughts…"
                value={commentText} onChange={e => setCommentText(e.target.value)} />
              <button className="btn-primary" style={{ alignSelf: 'flex-end', fontSize: 13 }} disabled={posting || !commentText.trim()} onClick={postComment}>
                {posting ? '…' : 'Comment'}
              </button>
            </div>
          </div>
        ) : (
          <div style={{ marginBottom: 28, padding: '16px 20px', background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 10, fontSize: 14, color: 'var(--text-secondary)' }}>
            <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>Sign in</Link> to comment and upvote.
          </div>
        )}

        {comments.length > 0 ? (
          <CommentThread comments={comments} toolId={id} onUpdate={loadAll} />
        ) : (
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
            No comments yet. Be the first!
          </div>
        )}
      </div>
    </div>
  )
}
