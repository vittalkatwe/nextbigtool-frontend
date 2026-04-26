import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import api from '../services/api'

const CATEGORY_COLORS = {
  Tutorial:       '#7c6af7',
  News:           '#38bdf8',
  Announcement:   '#f59e0b',
  'Product Update': '#f97316',
  'Case Study':   '#22c55e',
  Guide:          '#a78bfa',
  Opinion:        '#ec4899',
}

const BLOG_CONTENT_CSS = `
  .blog-content h1 { font-family: var(--font-display); font-weight: 800; font-size: 2em; letter-spacing: -0.02em; margin: 1.6em 0 0.5em; line-height: 1.2; }
  .blog-content h2 { font-family: var(--font-display); font-weight: 800; font-size: 1.5em; letter-spacing: -0.015em; margin: 1.5em 0 0.5em; line-height: 1.25; }
  .blog-content h3 { font-family: var(--font-display); font-weight: 700; font-size: 1.2em; margin: 1.4em 0 0.4em; line-height: 1.3; }
  .blog-content p { margin: 0 0 1.1em; line-height: 1.75; color: var(--text-secondary); }
  .blog-content strong, .blog-content b { font-weight: 700; color: var(--text-primary); }
  .blog-content em, .blog-content i { font-style: italic; }
  .blog-content u { text-decoration: underline; }
  .blog-content a { color: var(--accent); text-decoration: none; border-bottom: 1px solid rgba(124,106,247,0.4); transition: border-color 0.15s; }
  .blog-content a:hover { border-color: var(--accent); }
  .blog-content ul { list-style: disc; padding-left: 1.6em; margin: 0 0 1.1em; }
  .blog-content ol { list-style: decimal; padding-left: 1.6em; margin: 0 0 1.1em; }
  .blog-content li { margin-bottom: 0.4em; line-height: 1.65; color: var(--text-secondary); }
  .blog-content blockquote { border-left: 3px solid var(--accent); margin: 1.5em 0; padding: 0.6em 0 0.6em 1.2em; color: var(--text-muted); font-style: italic; }
  .blog-content hr { border: none; border-top: 1px solid var(--border); margin: 2em 0; }
  .blog-content img { max-width: 100%; height: auto; border-radius: 10px; margin: 1.2em 0; }
  .blog-content pre { background: var(--bg-elevated); border-radius: 8px; padding: 1em 1.2em; overflow-x: auto; margin: 1.2em 0; }
  .blog-content code { background: var(--bg-elevated); padding: 2px 6px; border-radius: 4px; font-size: 0.88em; font-family: monospace; }
  .blog-content pre code { background: none; padding: 0; }
`

export default function BlogDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [blog, setBlog] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    api.get(`/blogs/${id}`)
      .then(r => setBlog(r.data.data))
      .catch(err => {
        if (err.response?.status === 404) setNotFound(true)
      })
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: '60px 24px' }}>
      <div className="shimmer" style={{ height: 40, borderRadius: 8, marginBottom: 20, width: '70%' }} />
      <div className="shimmer" style={{ height: 400, borderRadius: 14, marginBottom: 32 }} />
      {[...Array(5)].map((_, i) => <div key={i} className="shimmer" style={{ height: 18, borderRadius: 6, marginBottom: 12, width: `${75 + Math.random() * 25}%` }} />)}
    </div>
  )

  if (notFound) return (
    <div style={{ textAlign: 'center', padding: '120px 24px', color: 'var(--text-muted)' }}>
      <div style={{ fontSize: 52, marginBottom: 18 }}>🔍</div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22, marginBottom: 10 }}>Post not found</h2>
      <p style={{ marginBottom: 24, color: 'var(--text-secondary)' }}>This blog post doesn't exist or has been removed.</p>
      <Link to="/blog"><button className="btn-primary">← Back to Blog</button></Link>
    </div>
  )

  if (!blog) return null

  const color = CATEGORY_COLORS[blog.category] || 'var(--accent)'
  const updated = new Date(blog.updatedAt)
  const dateStr = updated.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
  const timeStr = updated.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })

  return (
    <>
      <style>{BLOG_CONTENT_CSS}</style>
      <div style={{ maxWidth: 760, margin: '0 auto', padding: '52px 24px 100px' }} className="page-enter">

        {/* Back link */}
        <Link to="/blog" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', fontSize: 13, marginBottom: 32, transition: 'color 0.15s' }}
          onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
          onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>
          ← All Posts
        </Link>

        {/* Category + date */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18, flexWrap: 'wrap' }}>
          {blog.category && (
            <span style={{ fontSize: 11, fontFamily: 'var(--font-display)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', background: `${color}18`, color, border: `1px solid ${color}33`, borderRadius: 20, padding: '3px 10px' }}>
              {blog.category}
            </span>
          )}
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            Updated {dateStr} at {timeStr}
          </span>
        </div>

        {/* Title */}
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 'clamp(24px, 5vw, 38px)', lineHeight: 1.15, letterSpacing: '-0.025em', marginBottom: 32 }}>
          {blog.title}
        </h1>

        {/* Cover image */}
        {blog.topImageUrl && (
          <div style={{ marginBottom: 40, borderRadius: 14, overflow: 'hidden', border: '1px solid var(--border)' }}>
            <img src={blog.topImageUrl} alt={blog.title} style={{ width: '100%', maxHeight: 480, objectFit: 'cover', display: 'block' }} />
          </div>
        )}

        {/* Content */}
        <div
          className="blog-content"
          style={{ fontSize: 16, lineHeight: 1.75 }}
          dangerouslySetInnerHTML={{ __html: blog.content || '' }}
        />

        {/* Footer */}
        <div style={{ marginTop: 60, paddingTop: 24, borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Last updated {dateStr} at {timeStr}</span>
          <Link to="/blog"><button className="btn-ghost" style={{ fontSize: 13 }}>← Back to Blog</button></Link>
        </div>
      </div>
    </>
  )
}
