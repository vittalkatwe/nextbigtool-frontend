import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import { CAMPAIGN_DURATIONS } from '../lib/constants'
import FormField from '../components/ui/FormField'

export default function SponsorPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    productName: '', tagline: '', logoUrl: '', websiteUrl: '',
    duration: '', additionalNotes: '',
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const validate = () => {
    const e = {}
    if (!form.productName.trim()) e.productName = 'Product name is required'
    if (!form.websiteUrl.trim()) e.websiteUrl = 'Website URL is required'
    if (!form.duration) e.duration = 'Please select a campaign duration'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async () => {
    if (!validate()) return
    setLoading(true)
    try {
      await api.post('/sponsors', form)
      setSuccess(true)
    } catch (err) {
      setErrors({ submit: err.response?.data?.error || 'Submission failed. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  if (success) return (
    <div className="page-enter" style={{ maxWidth: 520, margin: '80px auto', padding: '0 24px', textAlign: 'center' }}>
      <div style={{ fontSize: 56, marginBottom: 20 }}>📣</div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 28, marginBottom: 12 }}>Campaign Requested!</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>We'll review your campaign details and reach out within 24 hours to get you set up.</p>
      <button className="btn-primary" onClick={() => navigate('/')}>Back to Home</button>
    </div>
  )

  const selectedDuration = CAMPAIGN_DURATIONS.find(d => d.value === form.duration)

  return (
    <div className="page-enter" style={{ maxWidth: 860, margin: '0 auto', padding: '48px 24px 80px' }}>
      <div style={{ textAlign: 'center', marginBottom: 52 }}>
        <div className="badge orange" style={{ marginBottom: 16 }}>📣 Reach 50k+ AI builders monthly</div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 40, letterSpacing: '-0.03em', marginBottom: 14 }}>
          Advertise on{' '}
          <span className="text-gradient">NextBigTool</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 16, maxWidth: 480, margin: '0 auto' }}>
          Get your AI tool in front of founders, developers and builders who are actively looking for tools.
        </p>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 48 }}>
        {[
          { n: '50k+', label: 'Monthly Visitors' },
          { n: '82%', label: 'Are Founders/Devs' },
          { n: '3.2×', label: 'Avg. Return on Ad Spend' },
        ].map(s => (
          <div key={s.n} className="card" style={{ padding: '20px', textAlign: 'center' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 28, color: 'var(--accent)', marginBottom: 4 }}>{s.n}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-display)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: 32, alignItems: 'start' }}>
        {/* Campaign duration selector */}
        <div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16, marginBottom: 16, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 11 }}>Campaign Duration</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {CAMPAIGN_DURATIONS.map(d => (
              <button
                key={d.value}
                type="button"
                onClick={() => set('duration', d.value)}
                style={{
                  padding: '16px 20px',
                  borderRadius: 10,
                  border: `2px solid ${form.duration === d.value ? 'var(--accent)' : 'var(--border)'}`,
                  background: form.duration === d.value ? 'var(--accent-glow)' : 'var(--bg-card)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s',
                  position: 'relative',
                }}
              >
                {d.savings && (
                  <div style={{ position: 'absolute', top: -1, right: 12, transform: 'translateY(-50%)', background: 'var(--accent-2)', color: 'white', fontSize: 10, fontFamily: 'var(--font-display)', fontWeight: 700, padding: '2px 8px', borderRadius: 20, letterSpacing: '0.04em' }}>
                    {d.savings}
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, color: form.duration === d.value ? 'var(--text-primary)' : 'var(--text-secondary)' }}>{d.label}</span>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, color: form.duration === d.value ? 'var(--accent)' : 'var(--text-primary)' }}>{d.price}</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{d.impressions}</div>
              </button>
            ))}
          </div>
          {errors.duration && <p className="error-text" style={{ marginTop: 8 }}>{errors.duration}</p>}

          {/* Preview card */}
          {selectedDuration && (
            <div className="card" style={{ marginTop: 20, padding: 16, border: '1px solid var(--accent)', background: 'var(--accent-glow)' }}>
              <p style={{ fontSize: 11, fontFamily: 'var(--font-display)', fontWeight: 600, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Campaign Summary</p>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                <strong style={{ color: 'var(--text-primary)' }}>{selectedDuration.label}</strong> campaign ·{' '}
                <strong style={{ color: 'var(--text-primary)' }}>{selectedDuration.price}</strong>
              </p>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{selectedDuration.impressions} estimated</p>
            </div>
          )}
        </div>

        {/* Form */}
        <div className="card" style={{ padding: '28px 24px' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 17, marginBottom: 24 }}>Campaign Details</h3>

          <FormField label="Product Name" required error={errors.productName}>
            <input className={`input ${errors.productName ? 'error' : ''}`} placeholder="e.g. WriteSonic AI" value={form.productName} onChange={e => set('productName', e.target.value)} />
          </FormField>

          <FormField label="Tagline" hint="Short compelling headline for your ad">
            <input className="input" placeholder="The AI that writes for you" maxLength={160} value={form.tagline} onChange={e => set('tagline', e.target.value)} />
          </FormField>

          <FormField label="Website URL" required error={errors.websiteUrl}>
            <input className={`input ${errors.websiteUrl ? 'error' : ''}`} placeholder="https://yourtool.com" value={form.websiteUrl} onChange={e => set('websiteUrl', e.target.value)} />
          </FormField>

          <FormField label="Logo URL" hint="Your brand logo for the ad unit">
            <input className="input" placeholder="https://yourtool.com/logo.png" value={form.logoUrl} onChange={e => set('logoUrl', e.target.value)} />
          </FormField>

          <FormField label="Additional Notes" hint="Anything specific about your campaign, target dates, special requests">
            <textarea className="input textarea" placeholder="e.g. We want to run during our product launch in June…" rows={3} value={form.additionalNotes} onChange={e => set('additionalNotes', e.target.value)} />
          </FormField>

          {errors.submit && <p className="error-text" style={{ marginBottom: 16 }}>{errors.submit}</p>}

          <button className="btn-primary" style={{ width: '100%', padding: '12px', fontSize: 15, marginTop: 8 }} onClick={submit} disabled={loading}>
            {loading ? 'Submitting…' : 'Request Campaign →'}
          </button>

          <p style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', marginTop: 12 }}>
            We'll reach out within 24h to confirm details and send an invoice.
          </p>
        </div>
      </div>
    </div>
  )
}