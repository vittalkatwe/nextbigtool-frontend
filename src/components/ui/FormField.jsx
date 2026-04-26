export default function FormField({ label, error, hint, children, required }) {
    return (
      <div style={{ marginBottom: 20 }}>
        {label && (
          <label className="label">
            {label}
            {required && <span style={{ color: 'var(--accent)', marginLeft: 3 }}>*</span>}
          </label>
        )}
        {children}
        {hint && !error && <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{hint}</p>}
        {error && <p className="error-text">{error}</p>}
      </div>
    )
  }