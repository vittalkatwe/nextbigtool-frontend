import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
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

function CategoryBadge({ category }) {
  const color = CATEGORY_COLORS[category] || '#94a3b8'
  return (
    <span style={{
      fontSize: 10, fontFamily: 'var(--font-display)', fontWeight: 700,
      textTransform: 'uppercase', letterSpacing: '0.07em',
      background: `${color}18`, color, border: `1px solid ${color}33`,
      borderRadius: 20, padding: '3px 9px',
    }}>{category}</span>
  )
}

function BlogCard({ blog }) {
  const navigate = useNavigate()
  const updated = new Date(blog.updatedAt)
  const dateStr = updated.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  const timeStr = updated.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })

  return (
    <article
      onClick={() => navigate(`/blog/${blog.id}`)}
      style={{
        background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14,
        overflow: 'hidden', cursor: 'pointer', transition: 'transform 0.18s, box-shadow 0.18s',
        display: 'flex', flexDirection: 'column',
      }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 8px 28px rgba(0,0,0,0.18)' }}
      onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '' }}
    >
      {/* Cover image */}
      <div style={{ width: '100%', aspectRatio: '16/9', overflow: 'hidden', background: 'var(--bg-elevated)', flexShrink: 0 }}>
        {blog.topImageUrl ? (
          <img src={blog.topImageUrl} alt={blog.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s' }}
            onMouseEnter={e => e.target.style.transform = 'scale(1.04)'}
            onMouseLeave={e => e.target.style.transform = ''}
          />
        ) : (
          <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg, var(--accent) 0%, #f97316 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontSize: 36, opacity: 0.5 }}>📝</span>
          </div>
        )}
      </div>

      {/* Card body */}
      <div style={{ padding: '18px 20px 20px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          {blog.category && <CategoryBadge category={blog.category} />}
        </div>

        <h2 style={{
          fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16,
          lineHeight: 1.4, letterSpacing: '-0.01em',
          marginBottom: 'auto',
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>
          {blog.title}
        </h2>

        <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            Updated {dateStr} · {timeStr}
          </span>
          <span style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 600 }}>Read →</span>
        </div>
      </div>
    </article>
  )
}

export default function BlogListPage() {
  const [blogs, setBlogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState('All')

  useEffect(() => {
    api.get('/blogs')
      .then(r => setBlogs(r.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const categories = ['All', ...Array.from(new Set(blogs.map(b => b.category).filter(Boolean)))]
  const filtered = activeCategory === 'All' ? blogs : blogs.filter(b => b.category === activeCategory)

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '56px 24px 100px' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 52 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(124,106,247,0.12)', border: '1px solid rgba(124,106,247,0.25)', borderRadius: 20, padding: '5px 14px', marginBottom: 18 }}>
          <span style={{ fontSize: 13 }}>📝</span>
          <span style={{ fontSize: 12, fontFamily: 'var(--font-display)', fontWeight: 700, color: '#7c6af7', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Blog</span>
        </div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 'clamp(28px, 5vw, 46px)', letterSpacing: '-0.03em', lineHeight: 1.1, marginBottom: 14 }}>
          Insights & Updates
        </h1>
        <p style={{ fontSize: 16, color: 'var(--text-secondary)', maxWidth: 480, margin: '0 auto' }}>
          Tutorials, news, and thoughts from the nextbigtool team.
        </p>
      </div>

      {/* Category filter */}
      {categories.length > 1 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginBottom: 40 }}>
          {categories.map(cat => {
            const active = activeCategory === cat
            const color = CATEGORY_COLORS[cat] || 'var(--accent)'
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                style={{
                  fontSize: 12, fontFamily: 'var(--font-display)', fontWeight: 700,
                  padding: '7px 16px', borderRadius: 20, cursor: 'pointer',
                  border: `1px solid ${active ? color : 'var(--border)'}`,
                  background: active ? `${color}18` : 'transparent',
                  color: active ? color : 'var(--text-muted)',
                  transition: 'all 0.15s',
                }}
              >{cat}</button>
            )
          })}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 24 }}>
          {[...Array(6)].map((_, i) => (
            <div key={i} className="shimmer" style={{ height: 320, borderRadius: 14 }} />
          ))}
        </div>
      )}

      {/* Empty */}
      {!loading && filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>📭</div>
          <p style={{ fontSize: 15 }}>No posts yet. Check back soon.</p>
        </div>
      )}

      {/* Grid */}
      {!loading && filtered.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 24 }}>
          {filtered.map(blog => <BlogCard key={blog.id} blog={blog} />)}
        </div>
      )}
    </div>
  )
}
