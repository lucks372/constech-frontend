import { useState, useEffect } from 'react';
import { getQueue, submitRequest, processNext } from '../../services/api';

export default function DeliveryQueue() {
  const [queue,     setQueue    ] = useState([]);
  const [loading,   setLoading  ] = useState(true);
  const [error,     setError    ] = useState(null);
  const [message,   setMessage  ] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [form,      setForm     ] = useState({
    site_id:'', material_id:'', quantity_requested:'', notes:''
  });

  useEffect(() => { fetchQueue(); }, []);

  const fetchQueue = async () => {
    try {
      setLoading(true);
      const res = await getQueue();
      setQueue(res.data.requests);
    } catch { setError('Failed to load queue.'); }
    finally  { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await submitRequest(form);
      setForm({ site_id:'', material_id:'', quantity_requested:'', notes:'' });
      setShowModal(false);
      setMessage('Request added to queue!');
      setTimeout(() => setMessage(null), 3000);
      fetchQueue();
    } catch (err) { setError('Failed to submit: ' + err.message); }
  };

  const handleProcess = async () => {
    try {
      const res = await processNext();
      setMessage(`Processed: Site ${res.data.done.site_id} — Material ${res.data.done.material_id}`);
      setTimeout(() => setMessage(null), 3000);
      fetchQueue();
    } catch (err) { setError('Failed to process: ' + err.message); }
  };

  return (
    <div>
      <div className="page-header">
        <h2>Delivery Request Queue</h2>
        <p>Submit and process material delivery requests — FIFO order</p>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error   && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1rem' }}>
          <h3>
            Pending Requests&nbsp;
            <span className={`badge ${queue.length > 0 ? 'badge-danger' : 'badge-success'}`}>
              {queue.length} in queue
            </span>
          </h3>
          <div style={{ display:'flex', gap:'8px' }}>
            <button onClick={fetchQueue}>Refresh</button>
            <button onClick={handleProcess} disabled={queue.length === 0} className="btn-primary">
              Process Next
            </button>
            <button onClick={() => setShowModal(true)} style={{ borderColor:'#2a2a2a' }}>
              + New Request
            </button>
          </div>
        </div>

        {loading ? <p style={{ color:'#444' }}>Loading...</p> : queue.length === 0 ? (
          <p style={{ color:'#444', fontStyle:'italic', padding:'1rem 0' }}>
            Queue is empty — no pending requests.
          </p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Position</th><th>Site ID</th><th>Material ID</th>
                  <th>Quantity</th><th>Notes</th><th>Status</th><th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {queue.map((r, i) => (
                  <tr key={r.id}>
                    <td>
                      {i === 0
                        ? <span className="next-badge">NEXT</span>
                        : <span style={{ color:'#444' }}>{i + 1}</span>
                      }
                    </td>
                    <td>{r.site_id}</td>
                    <td>{r.material_id}</td>
                    <td>{r.quantity_requested}</td>
                    <td style={{ color:'#555' }}>{r.notes || '—'}</td>
                    <td><span className="badge badge-pending">{r.status}</span></td>
                    <td style={{ color:'#444', fontSize:'12px' }}>
                      {new Date(r.timestamp).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>New Delivery Request</h3>
            <form onSubmit={handleSubmit}>
              <div style={{ display:'flex', flexDirection:'column', gap:'10px' }}>
                <input type="number" placeholder="Site ID (1–5)"
                  value={form.site_id} min="1" max="5" required
                  onChange={e => setForm({...form, site_id: e.target.value})}
                  style={{ width:'100%' }} />
                <input type="number" placeholder="Material ID (1–6)"
                  value={form.material_id} min="1" max="6" required
                  onChange={e => setForm({...form, material_id: e.target.value})}
                  style={{ width:'100%' }} />
                <input type="number" placeholder="Quantity needed"
                  value={form.quantity_requested} min="1" required
                  onChange={e => setForm({...form, quantity_requested: e.target.value})}
                  style={{ width:'100%' }} />
                <input placeholder="Notes (optional)"
                  value={form.notes}
                  onChange={e => setForm({...form, notes: e.target.value})}
                  style={{ width:'100%' }} />
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Submit Request</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}