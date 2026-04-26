import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import { CATEGORIES } from '../lib/constants'

const RANK_STYLES = [
  { bg: 'linear-gradient(135deg, #f59e0b, #fbbf24)', color: '#1a1000', label: '🥇', glow: 'rgba(245,158,11,0.3)' },
  { bg: 'linear-gradient(135deg, #94a3b8, #cbd5e1)', color: '#0f172a', label: '🥈', glow: 'rgba(148,163,184,0.3)' },
  { bg: 'linear-gradient(135deg, #b45309, #d97706)', color: '#1a0d00', label: '🥉', glow: 'rgba(180,83,9,0.3)' },
]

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
              {catLabel && <span className="badge">{catLabel}</span>}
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

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
          {tool.upvoteCount > 0 && (
            <span style={{ fontSize: 13, color: '#f59e0b', fontFamily: 'var(--font-display)', fontWeight: 700 }}>▲ {tool.upvoteCount} upvotes</span>
          )}
          {tool.commentCount > 0 && (
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{tool.commentCount} comments</span>
          )}
        </div>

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

function RankCard({ tool, rank }) {
  const catLabel = CATEGORIES.find(c => c.value === tool.category)?.label || tool.category
  const style = rank < 3 ? RANK_STYLES[rank] : null
  const isTop3 = rank < 3
  const [showModal, setShowModal] = useState(false)

  return (
    <>
      <div
        className={`stagger-item ${isTop3 ? '' : 'card-glow'}`}
        style={{
          display: 'flex', alignItems: 'center', gap: 16,
          padding: isTop3 ? '20px 24px' : '16px 20px',
          borderRadius: 12,
          background: 'var(--bg-card)',
          border: isTop3 ? `1px solid ${style.glow}` : '1px solid var(--border)',
          boxShadow: isTop3 ? `0 0 24px ${style.glow}` : 'none',
          position: 'relative',
          overflow: 'hidden',
          transition: 'all 0.3s',
          marginBottom: isTop3 ? 4 : 0,
          transform: rank === 0 ? 'scale(1.02)' : 'scale(1)',
          cursor: 'pointer',
        }}
        onClick={() => setShowModal(true)}
      >
        {isTop3 && (
          <div style={{
            position: 'absolute', left: 0, top: 0, bottom: 0, width: 3,
            background: style.bg,
          }} />
        )}

        <div style={{
          width: 36, height: 36, borderRadius: 10,
          background: isTop3 ? style.bg : 'var(--bg-elevated)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: isTop3 ? 18 : 13,
          fontFamily: 'var(--font-display)', fontWeight: 800,
          color: isTop3 ? style.color : 'var(--text-muted)',
          flexShrink: 0,
          boxShadow: isTop3 ? `0 2px 12px ${style.glow}` : 'none',
        }}>
          {isTop3 ? style.label : rank + 1}
        </div>

        {tool.logoUrl ? (
          <img src={tool.logoUrl} alt={tool.productName} style={{ width: 42, height: 42, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} />
        ) : (
          <div style={{
            width: 42, height: 42, borderRadius: 10,
            background: 'linear-gradient(135deg, var(--accent), #f97316)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontFamily: 'var(--font-display)', fontWeight: 800,
            fontSize: 16, flexShrink: 0,
          }}>{tool.productName[0]}</div>
        )}

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2, flexWrap: 'wrap' }}>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: isTop3 ? 16 : 14, color: 'var(--text-primary)' }}>
              {tool.productName}
            </span>
            {catLabel && <span className="badge" style={{ fontSize: 9 }}>{catLabel}</span>}
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {tool.tagline}
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2, flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: isTop3 ? 18 : 15, color: isTop3 ? '#f59e0b' : 'var(--text-secondary)' }}>
            ▲ {tool.upvoteCount}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{tool.commentCount} comments</div>
        </div>

        <button
          className="btn-ghost"
          style={{ fontSize: 12, padding: '6px 10px' }}
          onClick={e => { e.stopPropagation(); setShowModal(true) }}
        >
          Visit ↗
        </button>
      </div>
      {showModal && <ToolExpandedModal tool={tool} onClose={() => setShowModal(false)} />}
    </>
  )
}

export default function HallOfFamePage() {
  const [tools, setTools] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/hall-of-fame?limit=50')
      .then(r => setTools(r.data.data || []))
      .catch(() => setTools([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="page-enter" style={{ maxWidth: 760, margin: '0 auto', padding: '48px 24px 80px' }}>
      <div style={{ textAlign: 'center', marginBottom: 56, position: 'relative' }}>
        <div style={{ position: 'absolute', top: -40, left: '50%', transform: 'translateX(-50%)', width: 400, height: 200, background: 'radial-gradient(ellipse, rgba(245,158,11,0.1) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'relative' }}>
          <div style={{ fontSize: 56, marginBottom: 12, animation: 'float 4s ease-in-out infinite' }}>🏆</div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(28px,5vw,44px)', letterSpacing: '-0.03em', marginBottom: 12 }}>
            Hall of <span className="text-gradient-orange">Fame</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 15, maxWidth: 400, margin: '0 auto' }}>
            The most upvoted tools by our community. These are the tools builders trust.
          </p>
        </div>
      </div>

      {!loading && tools.length >= 3 && (
        <div style={{
          display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 24,
          fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 11,
          textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)',
        }}>
          <span style={{ background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)', color: '#f59e0b', padding: '3px 10px', borderRadius: 20 }}>
            🥇 Top Picks
          </span>
        </div>
      )}

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[...Array(8)].map((_, i) => (
            <div key={i} className="shimmer" style={{ height: 72, borderRadius: 12 }} />
          ))}
        </div>
      ) : tools.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text-muted)' }}>
          <p style={{ fontSize: 40, marginBottom: 12 }}>🔭</p>
          <p style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>No tools yet</p>
          <p style={{ fontSize: 13 }}>Only tools from Core plan members appear here.</p>
          <Link to="/submit" style={{ display: 'inline-block', marginTop: 20 }}>
            <button className="btn-primary">Submit a Tool</button>
          </Link>
        </div>
      ) : (
        <>
          {tools.slice(0, 3).map((tool, i) => (
            <RankCard key={tool.id} tool={tool} rank={i} />
          ))}

          {tools.length > 3 && (
            <>
              <div style={{ margin: '24px 0 16px', borderTop: '1px solid var(--border)', paddingTop: 24, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)' }}>
                Rest of the Leaderboard
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {tools.slice(3).map((tool, i) => (
                  <RankCard key={tool.id} tool={tool} rank={i + 3} />
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}
