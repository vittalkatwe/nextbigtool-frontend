export default function ChipSelect({ options, value = [], onChange }) {
  const toggle = (val) => {
    if (value.includes(val)) {
      onChange(value.filter(v => v !== val))
    } else {
      onChange([...value, val])
    }
  }

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      {options.map(opt => {
        const selected = value.includes(opt.value)
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => toggle(opt.value)}
            style={{
              padding: '6px 14px',
              borderRadius: 20,
              fontSize: 13,
              fontFamily: 'var(--font-display)',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.15s',
              border: `1px solid ${selected ? 'var(--accent, #7c6af7)' : 'var(--border, #2a2a3a)'}`,
              background: selected ? 'var(--accent-glow, rgba(124,106,247,0.15))' : 'var(--bg-elevated, #1a1a2e)',
              color: selected ? 'var(--accent, #7c6af7)' : 'var(--text-secondary, #a0a0b0)',
            }}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}