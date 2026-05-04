export default function EmptyState({ title, subtitle, action, onAction }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '4rem 2rem',
      gap: '12px',
      textAlign: 'center',
    }}>
      <div style={{
        width: '56px',
        height: '56px',
        borderRadius: '50%',
        background: 'rgba(88,166,255,0.08)',
        border: '1px solid rgba(88,166,255,0.12)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '22px',
        marginBottom: '4px',
      }}>
        —
      </div>
      <p style={{ fontSize: '15px', fontWeight: '500', color: '#e6edf3' }}>{title}</p>
      {subtitle && (
        <p style={{ fontSize: '13px', color: '#484f58', maxWidth: '320px', lineHeight: '1.6' }}>
          {subtitle}
        </p>
      )}
      {action && onAction && (
        <button
          onClick={onAction}
          className="btn-primary"
          style={{ marginTop: '8px' }}
        >
          {action}
        </button>
      )}
    </div>
  );
}