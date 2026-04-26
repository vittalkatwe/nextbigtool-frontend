import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import { CATEGORIES } from '../lib/constants'

function ToolExpandedModal({ tool, onClose }) {
  const catLabel = CATEGORIES.find(c => c.value === tool.category)?.label || tool.category

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 200,
        background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
      }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="card" style={{ width: '100%', maxWidth: 560, padding: 28, animation: 'fadeUp 0.25s ease both', maxHeight: '85vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {tool.logoUrl ? (
              <img src={tool.logoUrl} alt={tool.productName} style={{ width: 56, height: 56, borderRadius: 12, objectFit: 'cover', flexShrink: 0 }} />
            ) : (
              <div style={{ width: 56, height: 56, borderRadius: 12, background: 'linear-gradient(135deg, var(--accent), #f97316)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22, flexShrink: 0 }}>
                {tool.productName[0]}
              </div>
            )}
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 20, margin: '0 0 6px' }}>{tool.productName}</h2>
              <span className="badge">{catLabel}</span>
            </div>
          </div>
          <button className="btn-ghost" onClick={onClose} style={{ padding: '4px 8px', flexShrink: 0 }}>✕</button>
        </div>

        {tool.tagline && (
          <p style={{ fontSize: 15, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 14 }}>
            {tool.tagline}
          </p>
        )}

        {tool.description && (
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 16, whiteSpace: 'pre-wrap' }}>
            {tool.description}
          </p>
        )}

        {tool.platforms?.length > 0 && (
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 14 }}>
            {tool.platforms.map(p => (
              <span key={p} style={{ fontSize: 10, fontFamily: 'var(--font-display)', fontWeight: 600, color: 'var(--text-muted)', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 4, padding: '2px 6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{p}</span>
            ))}
          </div>
        )}

        {tool.upvoteCount > 0 && (
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 20, fontFamily: 'var(--font-display)', fontWeight: 600 }}>▲ {tool.upvoteCount} upvotes</p>
        )}

        <div style={{ display: 'flex', gap: 10 }}>
          <a href={tool.websiteUrl} target="_blank" rel="noopener noreferrer" style={{ flex: 1 }}>
            <button className="btn-primary" style={{ width: '100%', fontSize: 14 }}>Visit Website ↗</button>
          </a>
          <Link to={`/tools/${tool.id}`} style={{ flex: 1 }} onClick={onClose}>
            <button className="btn-secondary" style={{ width: '100%', fontSize: 14 }}>View Details</button>
          </Link>
        </div>
      </div>
    </div>
  )
}

function ToolCard({ tool, featured = false }) {
  const catLabel = CATEGORIES.find(c => c.value === tool.category)?.label || tool.category
  const [showModal, setShowModal] = useState(false)

  return (
    <>
      <div
        className={`${featured ? 'card-glow' : 'card hover-lift'}`}
        style={{ padding: 20, height: '100%', cursor: 'pointer', position: 'relative' }}
        onClick={() => setShowModal(true)}
      >
        {featured && (
          <div style={{ position: 'absolute', top: 12, right: 12 }}>
            <span className="badge-featured">⚡ Featured</span>
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 12 }}>
          {tool.logoUrl ? (
            <img src={tool.logoUrl} alt={tool.productName} style={{ width: 44, height: 44, borderRadius: 10, objectFit: 'cover', background: 'var(--bg-elevated)', flexShrink: 0 }} />
          ) : (
            <div style={{ width: 44, height: 44, borderRadius: 10, background: 'linear-gradient(135deg, var(--accent), #f97316)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, flexShrink: 0 }}>
              {tool.productName[0]}
            </div>
          )}
          <div style={{ minWidth: 0, paddingRight: featured ? 70 : 0 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, color: 'var(--text-primary)', marginBottom: 4 }}>{tool.productName}</h3>
            <span className="badge">{catLabel}</span>
          </div>
        </div>
        {tool.tagline && (
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 12, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {tool.tagline}
          </p>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {tool.platforms && tool.platforms.length > 0 && (
            <div style={{ display: 'flex', gap: 4, flex: 1, flexWrap: 'wrap' }}>
              {tool.platforms.slice(0, 3).map(p => (
                <span key={p} style={{ fontSize: 9, fontFamily: 'var(--font-display)', fontWeight: 600, color: 'var(--text-muted)', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 4, padding: '2px 5px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{p}</span>
              ))}
            </div>
          )}
          {tool.upvoteCount > 0 && (
            <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-display)', fontWeight: 600 }}>▲ {tool.upvoteCount}</span>
          )}
        </div>
      </div>
      {showModal && <ToolExpandedModal tool={tool} onClose={() => setShowModal(false)} />}
    </>
  )
}

export default function HomePage() {
  const [tools, setTools] = useState([])
  const [featured, setFeatured] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState('ALL')

  useEffect(() => {
    Promise.all([
      api.get('/tools').then(r => setTools(r.data.data || [])).catch(() => {}),
      api.get('/tools/featured').then(r => setFeatured(r.data.data || [])).catch(() => {}),
    ]).finally(() => setLoading(false))
  }, [])

  const filtered = activeCategory === 'ALL' ? tools : tools.filter(t => t.category === activeCategory)

  return (
    <div className="page-enter">
      {/* Hero */}
      <div style={{ position: 'relative', overflow: 'hidden', padding: '80px 24px 60px', textAlign: 'center' }}>
        <div className="animate-float" style={{ position: 'absolute', top: -80, left: '20%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(124,106,247,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div className="animate-float" style={{ position: 'absolute', top: -40, right: '20%', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(249,115,22,0.08) 0%, transparent 70%)', pointerEvents: 'none', animationDelay: '1s' }} />

        <div style={{ position: 'relative', maxWidth: 700, margin: '0 auto' }}>
          <div className="badge accent" style={{ marginBottom: 20, fontSize: 11 }}>
            🔥 The AI tools directory for builders
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(36px, 6vw, 64px)', lineHeight: 1.1, marginBottom: 20, letterSpacing: '-0.03em' }}>
            Discover the next{' '}
            <span className="text-gradient">big AI tool</span>
          </h1>
          <p style={{ fontSize: 17, color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 36, maxWidth: 480, margin: '0 auto 36px' }}>
            Curated directory of the best AI tools. Built by founders, for founders.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/submit">
              <button className="btn-primary ripple-container" style={{ padding: '12px 28px', fontSize: 15 }}>
                Submit Your Tool →
              </button>
            </Link>
            <Link to="/bip">
              <button className="btn-secondary" style={{ padding: '12px 28px', fontSize: 15 }}>
                Build in Public
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* Featured Section */}
      {featured.length > 0 && (
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px 48px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <div style={{ width: 3, height: 20, background: 'linear-gradient(180deg, var(--accent), #f97316)', borderRadius: 2 }} />
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, letterSpacing: '-0.01em' }}>
              ⚡ Featured Tools
            </h2>
            <span style={{ fontSize: 11, color: 'var(--text-muted)', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 20, padding: '2px 8px', fontFamily: 'var(--font-display)', fontWeight: 600 }}>
              Premium picks
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {featured.map((tool, i) => (
              <div key={tool.id} className="stagger-item" style={{ animationDelay: `${i * 0.06}s` }}>
                <ToolCard tool={tool} featured />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Category filter */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px 32px', overflowX: 'auto' }}>
        <div style={{ display: 'flex', gap: 8, paddingBottom: 4 }}>
          <button
            className={`chip ${activeCategory === 'ALL' ? 'selected' : ''}`}
            onClick={() => setActiveCategory('ALL')}
          >All</button>
          {CATEGORIES.map(c => (
            <button
              key={c.value}
              className={`chip ${activeCategory === c.value ? 'selected' : ''}`}
              onClick={() => setActiveCategory(c.value)}
            >{c.label}</button>
          ))}
        </div>
      </div>

      {/* Tools grid */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px 80px' }}>
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {[...Array(6)].map((_, i) => (
              <div key={i} className="shimmer" style={{ height: 140, borderRadius: 12 }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text-muted)' }}>
            <p style={{ fontSize: 40, marginBottom: 16 }}>🔭</p>
            <p style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 18, color: 'var(--text-secondary)', marginBottom: 8 }}>No tools yet</p>
            <p style={{ fontSize: 14 }}>Be the first to submit a tool in this category.</p>
            <Link to="/submit" style={{ display: 'inline-block', marginTop: 20 }}>
              <button className="btn-primary">Submit a Tool</button>
            </Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {filtered.map((tool, i) => (
              <div key={tool.id} className="stagger-item" style={{ animationDelay: `${i * 0.04}s` }}>
                <ToolCard tool={tool} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
