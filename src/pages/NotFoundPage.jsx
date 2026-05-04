import { useNavigate } from 'react-router-dom';

export default function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <div className="page" style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '60vh',
      textAlign: 'center',
      gap: '16px',
    }}>
      <p style={{
        fontSize: '72px',
        fontWeight: '700',
        background: 'linear-gradient(135deg, #58a6ff, #a371f7)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        lineHeight: 1,
      }}>
        404
      </p>
      <h2 style={{ color: '#f0f6fc' }}>Page not found</h2>
      <p style={{ color: '#484f58', maxWidth: '320px', fontSize: '14px' }}>
        The page you're looking for doesn't exist or has been moved.
      </p>
      <div style={{ display:'flex', gap:'10px', marginTop:'8px' }}>
        <button onClick={() => navigate(-1)}>Go back</button>
        <button onClick={() => navigate('/')} className="btn-primary">Dashboard</button>
      </div>
    </div>
  );
}