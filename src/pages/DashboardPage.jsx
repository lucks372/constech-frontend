import { useState, useEffect } from 'react';
import { getMaterials, getLogs, getQueue } from '../services/api';

export default function DashboardPage() {
  const [stats,   setStats  ] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError  ] = useState(null);

  useEffect(() => { fetchStats(); }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const [mRes, lRes, qRes] = await Promise.all([
        getMaterials(),
        getLogs({ limit: 10000 }),
        getQueue(),
      ]);
      setStats({
        totalMaterials: mRes.data.length,
        totalLogs:      lRes.data.count,
        queueSize:      qRes.data.size,
        recentLog:      lRes.data.data[0],
      });
    } catch {
      setError('Failed to load stats. Is your backend running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Constech construction site management — live overview</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p style={{ color: '#444' }}>Loading dashboard...</p>
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card" style={{ '--accent': '#3b82f6' }}>
              <p className="stat-label">Total Materials</p>
              <p className="stat-value">{stats.totalMaterials}</p>
              <p className="stat-sub">Types of construction material</p>
            </div>
            <div className="stat-card" style={{ '--accent': '#22c55e' }}>
              <p className="stat-label">Consumption Logs</p>
              <p className="stat-value">{stats.totalLogs.toLocaleString()}</p>
              <p className="stat-sub">Daily usage records in database</p>
            </div>
            <div className="stat-card" style={{ '--accent': stats.queueSize > 0 ? '#ef4444' : '#22c55e' }}>
              <p className="stat-label">Queue Size</p>
              <p className="stat-value">{stats.queueSize}</p>
              <p className="stat-sub">{stats.queueSize > 0 ? 'Pending delivery requests' : 'No pending requests'}</p>
            </div>
          </div>

          {stats.recentLog && (
            <div className="card">
              <h3 style={{ marginBottom: '1.25rem' }}>Most Recent Log Entry</h3>
              <div className="info-grid">
                {[
                  { label: 'Log ID',      value: stats.recentLog.log_id },
                  { label: 'Date',        value: new Date(stats.recentLog.log_date).toLocaleDateString() },
                  { label: 'Site ID',     value: stats.recentLog.site_id },
                  { label: 'Material ID', value: stats.recentLog.material_id },
                ].map(item => (
                  <div className="info-item" key={item.label}>
                    <label>{item.label}</label>
                    <span>{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="card">
            <h3 style={{ marginBottom: '1.25rem' }}>Quick Actions</h3>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <a href="/inventory" className="action-btn">View Inventory</a>
              <a href="/logs"      className="action-btn">Search Logs</a>
              <a href="/queue"     className="action-btn">Manage Queue</a>
              <button onClick={fetchStats} className="action-btn">Refresh Stats</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}