import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../hooks/useAuth'

const PLAN_ORDER = { FREE: 0, BASIC: 1, CORE: 2 }

const PLANS = [
  {
    id: 'FREE',
    name: 'Free',
    monthlyPrice: 0,
    yearlyPrice: 0,
    badge: null,
    highlight: false,
    icon: '🌱',
    description: 'Get started and explore',
    features: [
      { label: '1 tool listing', ok: true },
      { label: 'Upvote & comment on tools', ok: true },
      { label: 'Basic analytics (upvote/comment counts)', ok: true },
      { label: '1 Build in Public post (total)', ok: true },
      { label: 'Featured listing on approval', ok: false },
      { label: 'CSV export', ok: false },
      { label: 'Who upvoted & viewed', ok: false },
      { label: 'Advanced analytics', ok: false },
      { label: 'Follow-up messages', ok: false },
      { label: 'Hall of Fame eligibility', ok: false },
    ],
  },
  {
    id: 'BASIC',
    name: 'Basic',
    monthlyPrice: 19,
    yearlyPrice: 190,
    badge: null,
    highlight: false,
    icon: '🚀',
    description: 'For indie hackers & builders',
    features: [
      { label: '5 tool listings', ok: true },
      { label: 'Upvote & comment on tools', ok: true },
      { label: 'Basic analytics', ok: true },
      { label: '5 Build in Public posts/month', ok: true },
      { label: 'Featured 48h on approval', ok: true },
      { label: 'CSV export of analytics', ok: true },
      { label: 'Who upvoted & viewed', ok: true },
      { label: 'Advanced analytics', ok: true },
      { label: 'Follow-up messages', ok: false },
      { label: 'Hall of Fame eligibility', ok: false },
    ],
  },
  {
    id: 'CORE',
    name: 'Core',
    monthlyPrice: 79,
    yearlyPrice: 790,
    badge: 'Most Popular',
    highlight: true,
    icon: '⭐',
    description: 'For serious founders & teams',
    features: [
      { label: 'Unlimited tool listings', ok: true },
      { label: 'Upvote & comment on tools', ok: true },
      { label: 'Basic analytics', ok: true },
      { label: 'Unlimited Build in Public posts', ok: true },
      { label: 'Featured 48h on approval', ok: true },
      { label: 'CSV export of analytics', ok: true },
      { label: 'Who upvoted & viewed', ok: true },
      { label: 'Advanced insights & analytics', ok: true },
      { label: 'Follow-up messages to interested users', ok: true },
      { label: 'Hall of Fame eligibility', ok: true },
    ],
  },
]

export default function PricingPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [billing, setBilling] = useState('MONTHLY')
  const [currentPlan, setCurrentPlan] = useState('FREE')
  const [loading, setLoading] = useState(false)
  const [processingPlan, setProcessingPlan] = useState(null)

  useEffect(() => {
    if (user) {
      api.get('/subscriptions/my')
        .then(r => setCurrentPlan(r.data.data?.effectivePlan || r.data.data?.planType || 'FREE'))
        .catch(() => {})
    }
  }, [user])

  function getPrice(plan) {
    if (plan.monthlyPrice === 0) return { label: '$0', sub: 'forever' }
    if (billing === 'YEARLY') {
      return { label: `$${plan.yearlyPrice}`, sub: '/year · save 2 months' }
    }
    return { label: `$${plan.monthlyPrice}`, sub: '/month' }
  }

  function resetLoading() {
    setLoading(false)
    setProcessingPlan(null)
  }

  async function handleUpgrade(plan) {
    if (!user) { navigate('/login'); return }
    if (plan.id === 'FREE' || plan.id === currentPlan) return
    if (currentPlan !== 'FREE' && PLAN_ORDER[plan.id] <= PLAN_ORDER[currentPlan]) return

    const selectedBilling = billing  // capture before any state changes
    setProcessingPlan(plan.id)
    setLoading(true)

    try {
      const res = await api.post('/payments/create-order', { planType: plan.id, billingCycle: selectedBilling })
      const { type, data } = res.data
      const { keyId } = data

      let options

      if (type === 'SUBSCRIPTION') {
        // ── Monthly recurring: Razorpay Subscription checkout ──
        options = {
          key: keyId,
          subscription_id: data.subscriptionId,
          name: 'NextBigTool',
          description: `${plan.name} Plan · Billed monthly`,
          handler: async function (response) {
            try {
              await api.post('/payments/verify-subscription', {
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySubscriptionId: response.razorpay_subscription_id,
                razorpaySignature: response.razorpay_signature,
                planType: plan.id,
              })
              setCurrentPlan(plan.id)
              resetLoading()
              alert(`${plan.name} subscription activated! You'll be billed monthly automatically.`)
            } catch {
              resetLoading()
              alert('Mandate registered but verification failed. Contact support with payment ID: ' + response.razorpay_payment_id)
            }
          },
          modal: { ondismiss: resetLoading },
          prefill: { email: user?.email },
          theme: { color: '#7c6af7' },
        }
      } else {
        // ── Yearly one-time: Razorpay Order checkout ──
        options = {
          key: keyId,
          amount: data.amount,
          currency: data.currency,
          order_id: data.orderId,
          name: 'NextBigTool',
          description: `${plan.name} Plan · 1 year`,
          handler: async function (response) {
            try {
              await api.post('/payments/verify', {
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                planType: plan.id,
              })
              setCurrentPlan(plan.id)
              resetLoading()
              alert(`${plan.name} yearly plan activated!`)
            } catch {
              resetLoading()
              alert('Payment received but verification failed. Contact support with payment ID: ' + response.razorpay_payment_id)
            }
          },
          modal: { ondismiss: resetLoading },
          prefill: { email: user?.email },
          theme: { color: '#7c6af7' },
        }
      }

      const razorpay = new window.Razorpay(options)
      razorpay.open()
    } catch (err) {
      resetLoading()
      alert(err.response?.data?.error || 'Failed to initiate payment. Please try again.')
    }
  }

  return (
    <div className="page-enter" style={{ maxWidth: 1040, margin: '0 auto', padding: '64px 24px 80px' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 48 }}>
        <div className="badge accent" style={{ marginBottom: 16 }}>💎 Simple pricing</div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(28px,5vw,44px)', letterSpacing: '-0.03em', marginBottom: 12 }}>
          Invest in your <span className="text-gradient">distribution</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 16, maxWidth: 480, margin: '0 auto 32px' }}>
          From indie hacker to power founder. Pick the plan that fits where you are today.
        </p>

        {/* Billing toggle */}
        <div style={{ display: 'inline-flex', alignItems: 'center', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 28, padding: 4, gap: 2 }}>
          <button
            onClick={() => setBilling('MONTHLY')}
            style={{
              padding: '8px 20px', borderRadius: 24, fontSize: 13,
              fontFamily: 'var(--font-display)', fontWeight: 700, cursor: 'pointer', border: 'none',
              background: billing === 'MONTHLY' ? 'var(--accent)' : 'transparent',
              color: billing === 'MONTHLY' ? 'white' : 'var(--text-secondary)',
              transition: 'all 0.2s',
            }}
          >Monthly</button>
          <button
            onClick={() => setBilling('YEARLY')}
            style={{
              padding: '8px 20px', borderRadius: 24, fontSize: 13,
              fontFamily: 'var(--font-display)', fontWeight: 700, cursor: 'pointer', border: 'none',
              background: billing === 'YEARLY' ? 'var(--accent)' : 'transparent',
              color: billing === 'YEARLY' ? 'white' : 'var(--text-secondary)',
              display: 'flex', alignItems: 'center', gap: 6, transition: 'all 0.2s',
            }}
          >
            Yearly
            <span style={{ fontSize: 10, fontWeight: 700, background: 'rgba(34,197,94,0.2)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.4)', borderRadius: 10, padding: '1px 6px' }}>
              Save 17%
            </span>
          </button>
        </div>
      </div>

      {/* Plan cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
        {PLANS.map(plan => {
          const isCurrent = currentPlan === plan.id
          const price = getPrice(plan)

          return (
            <div
              key={plan.id}
              className={`stagger-item ${plan.highlight ? 'animate-glow' : ''}`}
              style={{
                background: 'var(--bg-card)',
                border: plan.highlight ? '2px solid var(--accent)' : '1px solid var(--border)',
                borderRadius: 16,
                padding: '28px 24px',
                position: 'relative',
                display: 'flex', flexDirection: 'column',
                transition: 'transform 0.25s, box-shadow 0.25s',
              }}
            >
              {plan.badge && (
                <div style={{ position: 'absolute', top: -13, left: '50%', transform: 'translateX(-50%)', background: 'var(--accent)', color: 'white', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase', padding: '4px 14px', borderRadius: 20, whiteSpace: 'nowrap' }}>
                  {plan.badge}
                </div>
              )}

              {isCurrent && (
                <div style={{ position: 'absolute', top: 14, right: 14, background: 'rgba(34,197,94,0.15)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.3)', fontSize: 10, fontFamily: 'var(--font-display)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', padding: '3px 8px', borderRadius: 20 }}>
                  Current
                </div>
              )}

              {/* Plan header */}
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 28, marginBottom: 8 }}>{plan.icon}</div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 20, marginBottom: 4 }}>{plan.name}</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 16 }}>{plan.description}</div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 36 }}>{price.label}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: 12, maxWidth: 140, lineHeight: 1.3 }}>{price.sub}</span>
                </div>
              </div>

              {/* Features */}
              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 24px', display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                {plan.features.map(f => (
                  <li key={f.label} style={{ display: 'flex', gap: 9, alignItems: 'flex-start', fontSize: 13, color: f.ok ? 'var(--text-secondary)' : 'var(--text-muted)', opacity: f.ok ? 1 : 0.5 }}>
                    <span style={{ color: f.ok ? '#22c55e' : 'var(--text-muted)', flexShrink: 0, marginTop: 1, fontWeight: 700 }}>
                      {f.ok ? '✓' : '✗'}
                    </span>
                    {f.label}
                  </li>
                ))}
              </ul>

              <button
                className={`btn-${plan.highlight ? 'primary' : 'secondary'} ripple-container`}
                style={{ width: '100%', padding: 12, fontSize: 14 }}
                disabled={
                  isCurrent ||
                  plan.id === 'FREE' ||
                  (currentPlan !== 'FREE' && PLAN_ORDER[plan.id] <= PLAN_ORDER[currentPlan]) ||
                  (loading && processingPlan === plan.id)
                }
                onClick={() => handleUpgrade(plan)}
              >
                {isCurrent
                  ? '✓ Current Plan'
                  : plan.id === 'FREE'
                  ? 'Free forever'
                  : currentPlan !== 'FREE' && PLAN_ORDER[plan.id] < PLAN_ORDER[currentPlan]
                  ? 'Downgrade not allowed'
                  : loading && processingPlan === plan.id
                  ? 'Processing…'
                  : `Upgrade to ${plan.name}`}
              </button>
            </div>
          )
        })}
      </div>

      <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 12, marginTop: 28 }}>
        Payments processed securely by Razorpay · Prices in INR equivalent · Cancel anytime
      </p>
    </div>
  )
}
