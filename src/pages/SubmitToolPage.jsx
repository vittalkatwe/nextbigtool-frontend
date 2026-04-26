import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import { CATEGORIES, TARGET_AUDIENCES, USE_CASES, PLATFORMS } from '../lib/constants'
import StepIndicator from '../components/ui/StepIndicator'
import ChipSelect from '../components/ui/ChipSelect'
import FormField from '../components/ui/FormField'

const STEPS = ['Basics', 'Media', 'Audience & Uses', 'Extras']
const MAX_SCREENSHOTS = 10

const EMPTY = {
  productName: '', websiteUrl: '', logoUrl: '', tagline: '',
  description: '', category: '',
  screenshots: [],
  videoUrl: '',
  targetAudiences: [], useCases: [], platforms: [],
  alternatives: [{ name: '', url: '' }],
  mrr: '', arr: '', discountCode: '',
}

export default function SubmitToolPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [uploadingScreenshot, setUploadingScreenshot] = useState(false)
  const [uploadingVideo, setUploadingVideo] = useState(false)
  const screenshotInputRef = useRef()
  const videoInputRef = useRef()

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const validateStep = () => {
    const e = {}
    if (step === 0) {
      if (!form.productName.trim()) e.productName = 'Product name is required'
      if (!form.websiteUrl.trim()) e.websiteUrl = 'Website URL is required'
      if (!form.tagline.trim()) e.tagline = 'Tagline is required'
      if (!form.description.trim()) e.description = 'Description is required'
      if (!form.category) e.category = 'Please select a category'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const next = () => { if (validateStep()) setStep(s => s + 1) }
  const back = () => setStep(s => s - 1)

  const addAlternative = () => set('alternatives', [...form.alternatives, { name: '', url: '' }])
  const removeAlternative = (i) => set('alternatives', form.alternatives.filter((_, idx) => idx !== i))
  const updateAlternative = (i, k, v) => {
    const alts = [...form.alternatives]
    alts[i] = { ...alts[i], [k]: v }
    set('alternatives', alts)
  }

  async function uploadScreenshots(files) {
    if (form.screenshots.length + files.length > MAX_SCREENSHOTS) {
      setErrors(e => ({ ...e, screenshots: `Maximum ${MAX_SCREENSHOTS} screenshots allowed` }))
      return
    }
    setUploadingScreenshot(true)
    try {
      const uploaded = []
      for (const file of files) {
        const fd = new FormData()
        fd.append('file', file)
        const res = await api.post('/upload/image', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        uploaded.push(res.data.url)
      }
      set('screenshots', [...form.screenshots, ...uploaded])
      setErrors(e => { const n = { ...e }; delete n.screenshots; return n })
    } catch (err) {
      setErrors(e => ({ ...e, screenshots: 'Upload failed. Check file size (max 5MB each).' }))
    } finally {
      setUploadingScreenshot(false)
    }
  }

  async function uploadVideo(file) {
    setUploadingVideo(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await api.post('/upload/video', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      set('videoUrl', res.data.url)
    } catch (err) {
      setErrors(e => ({ ...e, videoUrl: 'Video upload failed. Max 100MB.' }))
    } finally {
      setUploadingVideo(false)
    }
  }

  function removeScreenshot(idx) {
    set('screenshots', form.screenshots.filter((_, i) => i !== idx))
  }

  const submit = async () => {
    setLoading(true)
    try {
      const payload = {
        ...form,
        alternatives: form.alternatives.filter(a => a.name.trim()),
      }
      await api.post('/tools', payload)
      setSuccess(true)
    } catch (err) {
      setErrors({ submit: err.response?.data?.error || 'Submission failed. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  if (success) return (
    <div className="page-enter" style={{ maxWidth: 520, margin: '80px auto', padding: '0 24px', textAlign: 'center' }}>
      <div style={{ fontSize: 56, marginBottom: 20 }}>🎉</div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 28, marginBottom: 12 }}>Tool Submitted!</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>Your tool is under review and will be live within 24–48 hours.</p>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
        <button className="btn-primary" onClick={() => { setSuccess(false); setForm(EMPTY); setStep(0) }}>Submit Another</button>
        <button className="btn-secondary" onClick={() => navigate('/dashboard')}>View Dashboard</button>
      </div>
    </div>
  )

  return (
    <div className="page-enter" style={{ maxWidth: 680, margin: '0 auto', padding: '48px 24px 80px' }}>
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 32, letterSpacing: '-0.02em', marginBottom: 8 }}>
          List Your Tool
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>Get discovered by thousands of founders and builders.</p>
      </div>

      <StepIndicator steps={STEPS} current={step} />

      <div className="card" style={{ padding: '32px 28px' }}>

        {/* ── Step 0: Basics ── */}
        {step === 0 && (
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, marginBottom: 24 }}>Basic Information</h2>

            <FormField label="Product Name" required error={errors.productName}>
              <input className={`input ${errors.productName ? 'error' : ''}`} placeholder="e.g. Grammarly AI" value={form.productName} onChange={e => set('productName', e.target.value)} />
            </FormField>

            <FormField label="Website URL" required error={errors.websiteUrl}>
              <input className={`input ${errors.websiteUrl ? 'error' : ''}`} placeholder="https://yourtool.com" value={form.websiteUrl} onChange={e => set('websiteUrl', e.target.value)} />
            </FormField>

            <FormField label="Tagline" required error={errors.tagline} hint="One punchy sentence. Max 160 chars.">
              <input className={`input ${errors.tagline ? 'error' : ''}`} placeholder="e.g. Write 10x faster with AI" maxLength={160} value={form.tagline} onChange={e => set('tagline', e.target.value)} />
              <span style={{ fontSize: 11, color: 'var(--text-muted)', float: 'right', marginTop: 4 }}>{form.tagline.length}/160</span>
            </FormField>

            <FormField label="Logo URL" hint="Direct link to your logo image (PNG/SVG, square preferred)">
              <input className="input" placeholder="https://yourtool.com/logo.png" value={form.logoUrl} onChange={e => set('logoUrl', e.target.value)} />
            </FormField>

            <FormField label="Description" required error={errors.description} hint="Describe what your tool does, its key features and benefits.">
              <textarea className={`input textarea ${errors.description ? 'error' : ''}`} placeholder="Tell builders what makes your tool special..." rows={5} value={form.description} onChange={e => set('description', e.target.value)} />
            </FormField>

            <FormField label="Category" required error={errors.category}>
              <select className={`input ${errors.category ? 'error' : ''}`} value={form.category} onChange={e => set('category', e.target.value)}>
                <option value="">Select a category…</option>
                {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </FormField>
          </div>
        )}

        {/* ── Step 1: Media ── */}
        {step === 1 && (
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, marginBottom: 24 }}>Media</h2>

            {/* Screenshots */}
            <FormField label="Screenshots" hint={`Upload up to ${MAX_SCREENSHOTS} screenshots (PNG/JPG, max 5MB each)`} error={errors.screenshots}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                {form.screenshots.map((url, i) => (
                  <div key={i} style={{ position: 'relative', width: 100, height: 70 }}>
                    <img src={url} alt={`Screenshot ${i+1}`} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 6, border: '1px solid var(--border)' }} />
                    <button type="button" onClick={() => removeScreenshot(i)}
                      style={{ position: 'absolute', top: -6, right: -6, width: 18, height: 18, borderRadius: '50%', background: '#ef4444', color: 'white', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, lineHeight: 1 }}>
                      ✕
                    </button>
                  </div>
                ))}
                {form.screenshots.length < MAX_SCREENSHOTS && (
                  <button type="button" className="btn-secondary"
                    style={{ width: 100, height: 70, borderRadius: 6, fontSize: 12, flexDirection: 'column', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}
                    disabled={uploadingScreenshot}
                    onClick={() => screenshotInputRef.current?.click()}>
                    {uploadingScreenshot ? '…' : <><span style={{ fontSize: 20 }}>+</span><span>Add</span></>}
                  </button>
                )}
              </div>
              <input ref={screenshotInputRef} type="file" accept="image/*" multiple style={{ display: 'none' }}
                onChange={e => { if (e.target.files?.length) uploadScreenshots(Array.from(e.target.files)); e.target.value = '' }} />
              <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{form.screenshots.length}/{MAX_SCREENSHOTS} screenshots uploaded</p>
            </FormField>

            {/* Video */}
            <FormField label="Product Video" hint="Paste a YouTube/Vimeo URL or upload a video (max 100MB)" error={errors.videoUrl}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <input className="input" placeholder="https://youtube.com/watch?v=... or https://vimeo.com/..."
                  value={form.videoUrl} onChange={e => set('videoUrl', e.target.value)} />
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>or</span>
                  <button type="button" className="btn-secondary" style={{ fontSize: 12 }}
                    disabled={uploadingVideo}
                    onClick={() => videoInputRef.current?.click()}>
                    {uploadingVideo ? 'Uploading…' : 'Upload Video File'}
                  </button>
                  {form.videoUrl && form.videoUrl.startsWith('https://nextbigtool') && (
                    <span style={{ fontSize: 12, color: '#22c55e' }}>✓ Uploaded</span>
                  )}
                </div>
                <input ref={videoInputRef} type="file" accept="video/*" style={{ display: 'none' }}
                  onChange={e => { if (e.target.files?.[0]) uploadVideo(e.target.files[0]); e.target.value = '' }} />
              </div>
            </FormField>
          </div>
        )}

        {/* ── Step 2: Audience & Uses ── */}
        {step === 2 && (
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, marginBottom: 24 }}>Who is it for?</h2>

            <FormField label="Available On" hint="Select all platforms where your tool is available">
              <ChipSelect options={PLATFORMS} value={form.platforms} onChange={v => set('platforms', v)} />
            </FormField>

            <div style={{ height: 24 }} />

            <FormField label="Target Audience" hint="Select all that apply">
              <ChipSelect options={TARGET_AUDIENCES} value={form.targetAudiences} onChange={v => set('targetAudiences', v)} />
            </FormField>

            <div style={{ height: 24 }} />

            <FormField label="Use Cases" hint="Select the main use cases for your tool">
              <ChipSelect options={USE_CASES} value={form.useCases} onChange={v => set('useCases', v)} />
            </FormField>
          </div>
        )}

        {/* ── Step 3: Extras ── */}
        {step === 3 && (
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, marginBottom: 24 }}>Additional Info</h2>

            <FormField label="Alternatives" hint="List competing tools with similar functionality">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {form.alternatives.map((alt, i) => (
                  <div key={i} style={{ display: 'flex', gap: 8 }}>
                    <input className="input" placeholder="Tool name" value={alt.name} onChange={e => updateAlternative(i, 'name', e.target.value)} style={{ flex: 1 }} />
                    <input className="input" placeholder="URL (optional)" value={alt.url} onChange={e => updateAlternative(i, 'url', e.target.value)} style={{ flex: 1.5 }} />
                    {form.alternatives.length > 1 && (
                      <button type="button" className="btn-ghost" style={{ padding: '8px 10px', color: 'var(--error)' }} onClick={() => removeAlternative(i)}>✕</button>
                    )}
                  </div>
                ))}
                <button type="button" className="btn-ghost" style={{ alignSelf: 'flex-start', fontSize: 12 }} onClick={addAlternative}>+ Add another</button>
              </div>
            </FormField>

            <div style={{ height: 8 }} />
            <p style={{ fontFamily: 'var(--font-display)', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: 16 }}>Revenue & Deals (optional, not public)</p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <FormField label="MRR">
                <input className="input" placeholder="e.g. $2,400/mo" value={form.mrr} onChange={e => set('mrr', e.target.value)} />
              </FormField>
              <FormField label="ARR">
                <input className="input" placeholder="e.g. $28,000/yr" value={form.arr} onChange={e => set('arr', e.target.value)} />
              </FormField>
            </div>

            <FormField label="Discount Code" hint="Offer an exclusive discount for NextBigTool visitors">
              <input className="input" placeholder="e.g. NEXTBIG30" value={form.discountCode} onChange={e => set('discountCode', e.target.value)} />
            </FormField>

            {errors.submit && <p className="error-text" style={{ marginTop: 16 }}>{errors.submit}</p>}
          </div>
        )}

        {/* Navigation */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 32, paddingTop: 24, borderTop: '1px solid var(--border)' }}>
          {step > 0 ? (
            <button className="btn-secondary" onClick={back}>← Back</button>
          ) : <div />}

          {step < STEPS.length - 1 ? (
            <button className="btn-primary" onClick={next}>Continue →</button>
          ) : (
            <button className="btn-primary" onClick={submit} disabled={loading}>
              {loading ? 'Submitting…' : 'Submit Tool 🚀'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
