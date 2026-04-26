import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../hooks/useAuth'

// ── Constants ──────────────────────────────────────────────────────────────────

const STATUS_COLORS = {
  PENDING:  { bg: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: 'rgba(245,158,11,0.3)' },
  APPROVED: { bg: 'rgba(34,197,94,0.1)',   color: '#22c55e', border: 'rgba(34,197,94,0.3)' },
  REJECTED: { bg: 'rgba(239,68,68,0.1)',   color: '#ef4444', border: 'rgba(239,68,68,0.3)' },
  DRAFT:    { bg: 'rgba(100,116,139,0.1)', color: '#94a3b8', border: 'rgba(100,116,139,0.2)' },
}

const BLOG_CATEGORIES = ['Tutorial', 'News', 'Announcement', 'Product Update', 'Case Study', 'Guide', 'Opinion']
const CATEGORY_COLORS = {
  Tutorial: '#7c6af7', News: '#38bdf8', Announcement: '#f59e0b',
  'Product Update': '#f97316', 'Case Study': '#22c55e', Guide: '#a78bfa', Opinion: '#ec4899',
}

// ── Small helpers ──────────────────────────────────────────────────────────────

function StatusBadge({ status }) {
  const s = STATUS_COLORS[status] || STATUS_COLORS.DRAFT
  return (
    <span style={{ fontSize: 10, fontFamily: 'var(--font-display)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', background: s.bg, color: s.color, border: `1px solid ${s.border}`, borderRadius: 20, padding: '3px 8px' }}>
      {status}
    </span>
  )
}

// ── Rich Text Editor ───────────────────────────────────────────────────────────

const EDITOR_CSS = `
  .rich-editor-area { outline: none; min-height: 320px; font-size: 15px; line-height: 1.7; color: var(--text-primary); }
  .rich-editor-area h1 { font-family: var(--font-display); font-weight: 800; font-size: 1.9em; letter-spacing: -0.02em; margin: 0.8em 0 0.4em; }
  .rich-editor-area h2 { font-family: var(--font-display); font-weight: 800; font-size: 1.45em; letter-spacing: -0.015em; margin: 0.8em 0 0.4em; }
  .rich-editor-area h3 { font-family: var(--font-display); font-weight: 700; font-size: 1.15em; margin: 0.7em 0 0.3em; }
  .rich-editor-area p { margin: 0 0 0.8em; }
  .rich-editor-area a { color: var(--accent); text-decoration: underline; }
  .rich-editor-area ul { list-style: disc; padding-left: 1.4em; margin: 0 0 0.8em; }
  .rich-editor-area ol { list-style: decimal; padding-left: 1.4em; margin: 0 0 0.8em; }
  .rich-editor-area li { margin-bottom: 0.2em; }
  .rich-editor-area blockquote { border-left: 3px solid var(--accent); padding-left: 1em; color: var(--text-muted); font-style: italic; margin: 0.8em 0; }
  .rich-editor-area hr { border: none; border-top: 1px solid var(--border); margin: 1.2em 0; }
  .rich-editor-area img { max-width: 100%; border-radius: 8px; margin: 0.6em 0; }
`

function ToolbarBtn({ title, active, onClick, children }) {
  return (
    <button
      type="button"
      title={title}
      onMouseDown={e => { e.preventDefault(); onClick() }}
      style={{
        width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center',
        border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 13, fontWeight: 700,
        background: active ? 'rgba(124,106,247,0.18)' : 'transparent',
        color: active ? '#7c6af7' : 'var(--text-secondary)',
        transition: 'all 0.12s',
        flexShrink: 0,
      }}
      onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'var(--bg-elevated)' }}
      onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent' }}
    >
      {children}
    </button>
  )
}

function Divider() {
  return <div style={{ width: 1, height: 22, background: 'var(--border)', margin: '0 4px', flexShrink: 0 }} />
}

function RichEditor({ value, onChange }) {
  const editorRef = useRef(null)
  const [activeFormats, setActiveFormats] = useState({})
  const [linkModal, setLinkModal] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')
  const savedRangeRef = useRef(null)
  const imageInputRef = useRef(null)
  const [uploadingImage, setUploadingImage] = useState(false)

  // Load initial content once
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || ''
    }
  }, []) // intentionally only on mount

  const exec = useCallback((cmd, val = null) => {
    editorRef.current?.focus()
    document.execCommand(cmd, false, val)
    editorRef.current?.focus()
    updateFormats()
    onChange(editorRef.current?.innerHTML || '')
  }, [onChange])

  const updateFormats = useCallback(() => {
    setActiveFormats({
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      underline: document.queryCommandState('underline'),
      insertUnorderedList: document.queryCommandState('insertUnorderedList'),
      insertOrderedList: document.queryCommandState('insertOrderedList'),
    })
  }, [])

  function saveRange() {
    const sel = window.getSelection()
    if (sel && sel.rangeCount > 0) savedRangeRef.current = sel.getRangeAt(0).cloneRange()
  }

  function restoreRange() {
    if (!savedRangeRef.current) return
    const sel = window.getSelection()
    sel.removeAllRanges()
    sel.addRange(savedRangeRef.current)
  }

  function handleKeyDown(e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'b') { e.preventDefault(); exec('bold') }
    if ((e.ctrlKey || e.metaKey) && e.key === 'i') { e.preventDefault(); exec('italic') }
    if ((e.ctrlKey || e.metaKey) && e.key === 'u') { e.preventDefault(); exec('underline') }
  }

  function insertLink() {
    saveRange()
    setLinkModal(true)
  }

  function applyLink() {
    const url = linkUrl.trim()
    if (!url) { setLinkModal(false); return }
    restoreRange()
    const sel = window.getSelection()
    if (sel && sel.toString().length > 0) {
      exec('createLink', url)
    } else {
      const a = `<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>&nbsp;`
      exec('insertHTML', a)
    }
    setLinkModal(false)
    setLinkUrl('')
  }

  function insertHR() { exec('insertHTML', '<hr/>') }

  function formatBlock(tag) { exec('formatBlock', tag) }

  async function handleImageUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingImage(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const r = await api.post('/upload/image', fd)
      const url = r.data.url || r.data.imageUrl
      if (url) {
        editorRef.current?.focus()
        exec('insertHTML', `<img src="${url}" alt="" style="max-width:100%;border-radius:8px;" />`)
      }
    } catch {}
    finally { setUploadingImage(false); e.target.value = '' }
  }

  return (
    <>
      <style>{EDITOR_CSS}</style>
      <div style={{ border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden', background: 'var(--bg-card)' }}>

        {/* Toolbar */}
        <div style={{
          display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2, padding: '8px 10px',
          borderBottom: '1px solid var(--border)', background: 'var(--bg-elevated)',
          position: 'sticky', top: 0, zIndex: 2,
        }}>
          {/* Text style */}
          <ToolbarBtn title="Bold (Ctrl+B)" active={activeFormats.bold} onClick={() => exec('bold')}>
            <strong>B</strong>
          </ToolbarBtn>
          <ToolbarBtn title="Italic (Ctrl+I)" active={activeFormats.italic} onClick={() => exec('italic')}>
            <em>I</em>
          </ToolbarBtn>
          <ToolbarBtn title="Underline (Ctrl+U)" active={activeFormats.underline} onClick={() => exec('underline')}>
            <u>U</u>
          </ToolbarBtn>

          <Divider />

          {/* Headings */}
          <ToolbarBtn title="Heading 1" onClick={() => formatBlock('h1')}>
            <span style={{ fontSize: 11, fontWeight: 800, fontFamily: 'var(--font-display)' }}>H1</span>
          </ToolbarBtn>
          <ToolbarBtn title="Heading 2" onClick={() => formatBlock('h2')}>
            <span style={{ fontSize: 11, fontWeight: 800, fontFamily: 'var(--font-display)' }}>H2</span>
          </ToolbarBtn>
          <ToolbarBtn title="Heading 3" onClick={() => formatBlock('h3')}>
            <span style={{ fontSize: 11, fontWeight: 800, fontFamily: 'var(--font-display)' }}>H3</span>
          </ToolbarBtn>
          <ToolbarBtn title="Paragraph" onClick={() => formatBlock('p')}>
            <span style={{ fontSize: 11, fontFamily: 'var(--font-display)' }}>¶</span>
          </ToolbarBtn>

          <Divider />

          {/* Lists */}
          <ToolbarBtn title="Bullet List" active={activeFormats.insertUnorderedList} onClick={() => exec('insertUnorderedList')}>
            <svg width="15" height="15" viewBox="0 0 15 15" fill="currentColor">
              <circle cx="2" cy="4" r="1.5"/><rect x="5" y="3" width="9" height="2" rx="1"/>
              <circle cx="2" cy="8" r="1.5"/><rect x="5" y="7" width="9" height="2" rx="1"/>
              <circle cx="2" cy="12" r="1.5"/><rect x="5" y="11" width="9" height="2" rx="1"/>
            </svg>
          </ToolbarBtn>
          <ToolbarBtn title="Numbered List" active={activeFormats.insertOrderedList} onClick={() => exec('insertOrderedList')}>
            <svg width="15" height="15" viewBox="0 0 15 15" fill="currentColor">
              <text x="0" y="5" fontSize="5" fontWeight="bold">1.</text>
              <rect x="5" y="3" width="9" height="2" rx="1"/>
              <text x="0" y="9" fontSize="5" fontWeight="bold">2.</text>
              <rect x="5" y="7" width="9" height="2" rx="1"/>
              <text x="0" y="13" fontSize="5" fontWeight="bold">3.</text>
              <rect x="5" y="11" width="9" height="2" rx="1"/>
            </svg>
          </ToolbarBtn>

          <Divider />

          {/* Link */}
          <ToolbarBtn title="Insert Link" onClick={insertLink}>
            <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M10.586 7.414a4 4 0 010 5.657l-2 2a4 4 0 01-5.657-5.657l1-1"/>
              <path d="M9.414 12.586a4 4 0 010-5.657l2-2a4 4 0 015.657 5.657l-1 1"/>
            </svg>
          </ToolbarBtn>

          {/* Image */}
          <ToolbarBtn title={uploadingImage ? 'Uploading…' : 'Insert Image'} onClick={() => imageInputRef.current?.click()}>
            {uploadingImage
              ? <div style={{ width: 14, height: 14, border: '2px solid var(--accent)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
              : <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="2" y="3" width="16" height="14" rx="2"/><circle cx="7" cy="8" r="1.5"/>
                  <path d="M2 15l5-5 3 3 3-4 5 6"/>
                </svg>
            }
          </ToolbarBtn>
          <input ref={imageInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} />

          {/* Quote & HR */}
          <ToolbarBtn title="Blockquote" onClick={() => formatBlock('blockquote')}>
            <svg width="15" height="15" viewBox="0 0 20 20" fill="currentColor">
              <path d="M3 4h6v6H3V4zm0 0l2 6M11 4h6v6h-6V4zm0 0l2 6"/>
              <rect x="3" y="4" width="5.5" height="5.5" rx="1" opacity="0.3"/>
              <rect x="11" y="4" width="5.5" height="5.5" rx="1" opacity="0.3"/>
              <text x="3.5" y="9" fontSize="7" fontWeight="bold">"</text>
              <text x="11.5" y="9" fontSize="7" fontWeight="bold">"</text>
            </svg>
          </ToolbarBtn>
          <ToolbarBtn title="Horizontal Rule" onClick={insertHR}>
            <span style={{ fontSize: 11 }}>—</span>
          </ToolbarBtn>

          <Divider />

          {/* Undo / Redo */}
          <ToolbarBtn title="Undo (Ctrl+Z)" onClick={() => exec('undo')}>
            <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor"><path d="M4 7h8a5 5 0 010 10H7"/><path d="M4 7l3-3M4 7l3 3" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round"/></svg>
          </ToolbarBtn>
          <ToolbarBtn title="Redo (Ctrl+Y)" onClick={() => exec('redo')}>
            <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor"><path d="M16 7H8a5 5 0 000 10h5"/><path d="M16 7l-3-3M16 7l-3 3" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round"/></svg>
          </ToolbarBtn>

          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>

        {/* Editor area */}
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          className="rich-editor-area"
          style={{ padding: '20px 24px', minHeight: 340 }}
          onInput={e => onChange(e.currentTarget.innerHTML)}
          onKeyUp={updateFormats}
          onMouseUp={updateFormats}
          onKeyDown={handleKeyDown}
          onBlur={() => saveRange()}
          data-placeholder="Start writing your blog post here…"
        />
      </div>

      {/* Link modal */}
      {linkModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={e => e.target === e.currentTarget && setLinkModal(false)}>
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: 24, width: 380 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, marginBottom: 14 }}>Insert Link</div>
            <input
              className="input"
              placeholder="https://example.com"
              value={linkUrl}
              onChange={e => setLinkUrl(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && applyLink()}
              autoFocus
              style={{ marginBottom: 14 }}
            />
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn-ghost" style={{ fontSize: 13 }} onClick={() => setLinkModal(false)}>Cancel</button>
              <button className="btn-primary" style={{ fontSize: 13 }} onClick={applyLink}>Insert</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

// ── Blog Editor Form ───────────────────────────────────────────────────────────

function BlogEditorForm({ initial, onSaved, onCancel }) {
  const [title, setTitle] = useState(initial?.title || '')
  const [category, setCategory] = useState(initial?.category || '')
  const [topImageUrl, setTopImageUrl] = useState(initial?.topImageUrl || '')
  const [content, setContent] = useState(initial?.content || '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [uploadingCover, setUploadingCover] = useState(false)
  const coverInputRef = useRef(null)

  async function uploadCover(file) {
    setUploadingCover(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const r = await api.post('/upload/image', fd)
      setTopImageUrl(r.data.url || r.data.imageUrl || '')
    } catch { setError('Cover upload failed') }
    finally { setUploadingCover(false) }
  }

  async function save() {
    if (!title.trim()) { setError('Title is required'); return }
    setSaving(true); setError(null)
    try {
      const payload = { title: title.trim(), category, topImageUrl, content }
      if (initial?.id) {
        await api.put(`/blogs/${initial.id}`, payload)
      } else {
        await api.post('/blogs', payload)
      }
      onSaved()
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to save')
    } finally { setSaving(false) }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22, maxWidth: 860 }}>
      {/* Title */}
      <div>
        <label style={{ fontSize: 12, fontFamily: 'var(--font-display)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Title *</label>
        <input
          className="input"
          placeholder="Enter blog post title…"
          value={title}
          onChange={e => setTitle(e.target.value)}
          style={{ fontSize: 16, fontFamily: 'var(--font-display)', fontWeight: 700 }}
        />
      </div>

      {/* Category + Cover image row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div>
          <label style={{ fontSize: 12, fontFamily: 'var(--font-display)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Category</label>
          <select className="input" value={category} onChange={e => setCategory(e.target.value)}>
            <option value="">— Select category —</option>
            {BLOG_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label style={{ fontSize: 12, fontFamily: 'var(--font-display)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Cover Image</label>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input className="input" placeholder="Paste URL or upload →" value={topImageUrl} onChange={e => setTopImageUrl(e.target.value)} style={{ flex: 1 }} />
            <button type="button" className="btn-ghost" style={{ fontSize: 12, padding: '8px 12px', flexShrink: 0 }}
              onClick={() => coverInputRef.current?.click()}>
              {uploadingCover ? '…' : '↑ Upload'}
            </button>
            <input ref={coverInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => { const f = e.target.files?.[0]; if (f) uploadCover(f); e.target.value = '' }} />
          </div>
          {topImageUrl && <img src={topImageUrl} alt="cover preview" style={{ marginTop: 8, width: '100%', height: 80, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border)' }} />}
        </div>
      </div>

      {/* Rich editor */}
      <div>
        <label style={{ fontSize: 12, fontFamily: 'var(--font-display)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', display: 'block', marginBottom: 8 }}>Content</label>
        <RichEditor value={content} onChange={setContent} />
      </div>

      {error && (
        <div style={{ padding: '10px 14px', background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, fontSize: 13 }}>{error}</div>
      )}

      <div style={{ display: 'flex', gap: 10 }}>
        <button className="btn-primary" style={{ fontSize: 13 }} onClick={save} disabled={saving}>
          {saving ? 'Saving…' : initial?.id ? 'Update Post' : 'Publish Post'}
        </button>
        <button className="btn-ghost" style={{ fontSize: 13 }} onClick={onCancel}>Cancel</button>
      </div>
    </div>
  )
}

// ── Blog Admin Section ─────────────────────────────────────────────────────────

function BlogsAdminSection() {
  const [blogs, setBlogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('list') // 'list' | 'new' | 'edit'
  const [editing, setEditing] = useState(null)
  const [editFull, setEditFull] = useState(null)
  const [loadingEdit, setLoadingEdit] = useState(false)

  function load() {
    setLoading(true)
    api.get('/blogs').then(r => setBlogs(r.data.data || [])).catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  async function startEdit(blog) {
    setLoadingEdit(true)
    try {
      const r = await api.get(`/blogs/${blog.id}`)
      setEditFull(r.data.data)
      setEditing(blog)
      setView('edit')
    } catch {}
    finally { setLoadingEdit(false) }
  }

  async function deleteBlog(id) {
    if (!window.confirm('Delete this blog post?')) return
    try {
      await api.delete(`/blogs/${id}`)
      setBlogs(prev => prev.filter(b => b.id !== id))
    } catch {}
  }

  function onSaved() {
    setView('list')
    setEditing(null)
    setEditFull(null)
    load()
  }

  if (view === 'new') {
    return (
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
          <button className="btn-ghost" style={{ fontSize: 13 }} onClick={() => setView('list')}>← Back</button>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18 }}>New Blog Post</h2>
        </div>
        <BlogEditorForm onSaved={onSaved} onCancel={() => setView('list')} />
      </div>
    )
  }

  if (view === 'edit' && editFull) {
    return (
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
          <button className="btn-ghost" style={{ fontSize: 13 }} onClick={() => { setView('list'); setEditFull(null) }}>← Back</button>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18 }}>Edit Post</h2>
        </div>
        <BlogEditorForm initial={editFull} onSaved={onSaved} onCancel={() => { setView('list'); setEditFull(null) }} />
      </div>
    )
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, marginBottom: 2 }}>Blog Posts</h2>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{blogs.length} post{blogs.length !== 1 ? 's' : ''} published</p>
        </div>
        <button className="btn-primary" style={{ fontSize: 13 }} onClick={() => setView('new')}>+ New Post</button>
      </div>

      {loading || loadingEdit ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[...Array(3)].map((_, i) => <div key={i} className="shimmer" style={{ height: 72, borderRadius: 10 }} />)}
        </div>
      ) : blogs.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>📝</div>
          <p style={{ marginBottom: 20 }}>No blog posts yet.</p>
          <button className="btn-primary" onClick={() => setView('new')}>Write Your First Post</button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {blogs.map(blog => {
            const color = CATEGORY_COLORS[blog.category] || '#94a3b8'
            const updated = new Date(blog.updatedAt)
            return (
              <div key={blog.id} className="card" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 14 }}>
                {/* Thumbnail */}
                <div style={{ width: 52, height: 40, borderRadius: 8, overflow: 'hidden', flexShrink: 0, background: 'var(--bg-elevated)' }}>
                  {blog.topImageUrl
                    ? <img src={blog.topImageUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg,var(--accent),#f97316)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>📝</div>
                  }
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{blog.title}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 3 }}>
                    {blog.category && (
                      <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', background: `${color}18`, color, border: `1px solid ${color}33`, borderRadius: 12, padding: '1px 7px' }}>{blog.category}</span>
                    )}
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      Updated {updated.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} · {updated.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                  <button className="btn-ghost" style={{ fontSize: 12 }} onClick={() => startEdit(blog)}>Edit</button>
                  <a href={`/blog/${blog.id}`} target="_blank" rel="noopener noreferrer">
                    <button className="btn-ghost" style={{ fontSize: 12 }}>View ↗</button>
                  </a>
                  <button className="btn-ghost" style={{ fontSize: 12, color: '#ef4444' }} onClick={() => deleteBlog(blog.id)}>Delete</button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ── Main Admin Dashboard ───────────────────────────────────────────────────────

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
  const filteredTools = tab === 'pending' ? pendingTools : tab === 'all' ? tools : []

  const TABS = [
    ['pending', 'Pending Review'],
    ['all', 'All Tools'],
    ['users', 'Users'],
    ['blogs', 'Blog Posts'],
  ]

  return (
    <div className="page-enter" style={{ maxWidth: 1000, margin: '0 auto', padding: '48px 24px 80px' }}>
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 28, letterSpacing: '-0.02em', marginBottom: 4 }}>Admin Dashboard</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Manage tools, users, and content</p>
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

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, borderBottom: '1px solid var(--border)', marginBottom: 28, flexWrap: 'wrap' }}>
        {TABS.map(([v, l]) => (
          <button key={v} className="btn-ghost"
            onClick={() => { setTab(v); if (v === 'users') loadUsers() }}
            style={{
              padding: '10px 16px', borderRadius: '6px 6px 0 0',
              borderBottom: tab === v ? '2px solid var(--accent)' : '2px solid transparent',
              color: tab === v ? 'var(--accent)' : 'var(--text-secondary)',
              fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 13,
            }}>
            {l}
            {v === 'pending' && pendingTools.length > 0 && (
              <span style={{ marginLeft: 6, background: '#ef4444', color: 'white', borderRadius: 10, padding: '1px 6px', fontSize: 10 }}>{pendingTools.length}</span>
            )}
          </button>
        ))}
      </div>

      {/* Blogs tab */}
      {tab === 'blogs' && <BlogsAdminSection />}

      {/* Other tabs */}
      {tab !== 'blogs' && (loading ? (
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
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>No tools found</div>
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
      ))}
    </div>
  )
}
