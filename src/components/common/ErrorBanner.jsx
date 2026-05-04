export default function ErrorBanner({ message, onRetry, onDismiss }) {
  return (
    <div style={{
      background: 'rgba(248,81,73,0.08)',
      border: '1px solid rgba(248,81,73,0.2)',
      borderRadius: '10px',
      padding: '14px 18px',
      marginBottom: '1rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '12px',
      animation: 'fadeIn 0.3s ease',
    }}>
      <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
        <div style={{
          width: '20px', height: '20px',
          borderRadius: '50%',
          background: 'rgba(248,81,73,0.15)',
          border: '1px solid rgba(248,81,73,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '11px', color: '#f85149', fontWeight: '700',
          flexShrink: 0,
        }}>!</div>
        <p style={{ fontSize: '13px', color: '#f85149' }}>{message}</p>
      </div>
      <div style={{ display:'flex', gap:'8px', flexShrink:0 }}>
        {onRetry && (
          <button
            onClick={onRetry}
            style={{
              fontSize:'12px', padding:'5px 12px',
              background:'rgba(248,81,73,0.1)',
              color:'#f85149',
              border:'1px solid rgba(248,81,73,0.2)',
              borderRadius:'6px',
            }}
          >
            Retry
          </button>
        )}
        {onDismiss && (
          <button
            onClick={onDismiss}
            style={{
              fontSize:'12px', padding:'5px 10px',
              background:'transparent',
              color:'#484f58',
              border:'1px solid #21262d',
              borderRadius:'6px',
            }}
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}