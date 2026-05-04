export default function StatsCard({ title, value, color, subtitle }) {
  return (
    <div style={{
      background: 'white',
      border: '1px solid #ddd',
      borderRadius: '8px',
      padding: '1.5rem',
      borderLeft: `4px solid ${color}`,
    }}>
      <p style={{
        color: 'gray',
        fontSize: '13px',
        marginBottom: '6px',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
      }}>
        {title}
      </p>
      <p style={{
        fontSize: '32px',
        fontWeight: '500',
        color: '#333',
        marginBottom: '4px'
      }}>
        {value}
      </p>
      {subtitle && (
        <p style={{ fontSize: '12px', color: 'gray' }}>
          {subtitle}
        </p>
      )}
    </div>
  );
}