import Spinner    from '../common/Spinner';
import EmptyState from '../common/EmptyState';
import ErrorBanner from '../common/ErrorBanner';
import { useState, useEffect } from 'react';
import { getMaterials, addMaterial, updateMaterial, deleteMaterial } from '../../services/api';

export default function MaterialsTable() {
  const [materials,  setMaterials ] = useState([]);
  const [loading,    setLoading   ] = useState(true);
  const [error,      setError     ] = useState(null);
  const [success,    setSuccess   ] = useState(null);
  const [showAdd,    setShowAdd   ] = useState(false);
  const [showEdit,   setShowEdit  ] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [addForm,    setAddForm   ] = useState({ material_name:'', unit:'', unit_cost:'' });
  const [editForm,   setEditForm  ] = useState({ material_name:'', unit:'', unit_cost:'' });

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const res = await getMaterials();
      setMaterials(res.data);
    } catch { setError('Failed to load materials.'); }
    finally  { setLoading(false); }
  };

  const showMsg = (msg) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(null), 3000);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await addMaterial(addForm);
      setAddForm({ material_name:'', unit:'', unit_cost:'' });
      setShowAdd(false);
      showMsg('Material added successfully!');
      fetchAll();
    } catch (err) { setError('Failed to add: ' + err.message); }
  };

  const openEdit = (material) => {
    setEditTarget(material);
    setEditForm({
      material_name: material.material_name,
      unit:          material.unit,
      unit_cost:     material.unit_cost,
    });
    setShowEdit(true);
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    try {
      await updateMaterial(editTarget.material_id, editForm);
      setShowEdit(false);
      setEditTarget(null);
      showMsg('Material updated successfully!');
      fetchAll();
    } catch (err) { setError('Failed to update: ' + err.message); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await deleteMaterial(id);
      showMsg('Material deleted.');
      fetchAll();
    } catch (err) { setError('Failed to delete: ' + err.message); }
  };

  return (
    <div>
      <div className="page-header">
        <h2>Materials Inventory</h2>
        <p>Manage all construction materials, units, and costs</p>
      </div>

     {error   && <ErrorBanner message={error} onRetry={fetchAll} onDismiss={() => setError(null)} />}
     {success && <div className="alert alert-success" onClick={() => setSuccess(null)} style={{ cursor:'pointer' }}>{success}</div>}

      <div className="card">
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.25rem' }}>
          <p style={{ color:'#7d8590', fontSize:'13px' }}>
            {materials.length} materials in database
          </p>
          <button className="btn-primary" onClick={() => setShowAdd(true)}>
            + Add Material
          </button>
        </div>

        {loading ? (
  <Spinner message="Loading materials..." />
) : materials.length === 0 ? (
  <EmptyState message="No materials found. Add one to get started." />
) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Material Name</th>
                  <th>Unit</th>
                  <th>Unit Cost</th>
                  <th>Stock Qty</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {materials.map(m => (
                  <tr key={m.material_id}>
                    <td style={{ color:'#484f58' }}>{m.material_id}</td>
                    <td style={{ color:'#f0f6fc', fontWeight:'500' }}>{m.material_name}</td>
                    <td>{m.unit}</td>
                    <td style={{ color:'#58a6ff' }}>AED {parseFloat(m.unit_cost).toFixed(2)}</td>
                    <td>{m.stock_quantity}</td>
                    <td>
                      <div style={{ display:'flex', gap:'6px' }}>
                        <button
                          onClick={() => openEdit(m)}
                          style={{
                            padding:'5px 12px',
                            fontSize:'12px',
                            background:'rgba(88,166,255,0.1)',
                            color:'#58a6ff',
                            border:'1px solid rgba(88,166,255,0.2)',
                            borderRadius:'6px',
                          }}
                        >
                          Edit
                        </button>
                        <button
                          className="btn-danger"
                          style={{ padding:'5px 12px', fontSize:'12px' }}
                          onClick={() => handleDelete(m.material_id, m.material_name)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Material Modal */}
      {showAdd && (
        <div className="modal-overlay" onClick={() => setShowAdd(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Add New Material</h3>
            <form onSubmit={handleAdd}>
              <div style={{ display:'flex', flexDirection:'column', gap:'10px' }}>
                <div>
                  <label style={{ display:'block', fontSize:'12px', color:'#7d8590', marginBottom:'5px' }}>
                    Material Name
                  </label>
                  <input
                    placeholder="e.g. Portland Cement"
                    value={addForm.material_name}
                    onChange={e => setAddForm({...addForm, material_name: e.target.value})}
                    required style={{ width:'100%' }}
                  />
                </div>
                <div>
                  <label style={{ display:'block', fontSize:'12px', color:'#7d8590', marginBottom:'5px' }}>
                    Unit
                  </label>
                  <input
                    placeholder="e.g. kg, bags, cubic_m"
                    value={addForm.unit}
                    onChange={e => setAddForm({...addForm, unit: e.target.value})}
                    required style={{ width:'100%' }}
                  />
                </div>
                <div>
                  <label style={{ display:'block', fontSize:'12px', color:'#7d8590', marginBottom:'5px' }}>
                    Unit Cost (AED)
                  </label>
                  <input
                    type="number" step="0.01" placeholder="e.g. 12.50"
                    value={addForm.unit_cost}
                    onChange={e => setAddForm({...addForm, unit_cost: e.target.value})}
                    required style={{ width:'100%' }}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setShowAdd(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Add Material</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Material Modal */}
      {showEdit && editTarget && (
        <div className="modal-overlay" onClick={() => setShowEdit(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>
              Edit Material
              <span style={{
                marginLeft:'10px',
                fontSize:'12px',
                color:'#58a6ff',
                fontWeight:'400',
                background:'rgba(88,166,255,0.1)',
                padding:'2px 8px',
                borderRadius:'4px',
                border:'1px solid rgba(88,166,255,0.2)',
              }}>
                ID #{editTarget.material_id}
              </span>
            </h3>
            <form onSubmit={handleEdit}>
              <div style={{ display:'flex', flexDirection:'column', gap:'10px' }}>
                <div>
                  <label style={{ display:'block', fontSize:'12px', color:'#7d8590', marginBottom:'5px' }}>
                    Material Name
                  </label>
                  <input
                    placeholder="Material name"
                    value={editForm.material_name}
                    onChange={e => setEditForm({...editForm, material_name: e.target.value})}
                    required style={{ width:'100%' }}
                  />
                </div>
                <div>
                  <label style={{ display:'block', fontSize:'12px', color:'#7d8590', marginBottom:'5px' }}>
                    Unit
                  </label>
                  <input
                    placeholder="Unit"
                    value={editForm.unit}
                    onChange={e => setEditForm({...editForm, unit: e.target.value})}
                    required style={{ width:'100%' }}
                  />
                </div>
                <div>
                  <label style={{ display:'block', fontSize:'12px', color:'#7d8590', marginBottom:'5px' }}>
                    Unit Cost (AED)
                  </label>
                  <input
                    type="number" step="0.01"
                    value={editForm.unit_cost}
                    onChange={e => setEditForm({...editForm, unit_cost: e.target.value})}
                    required style={{ width:'100%' }}
                  />
                </div>
              </div>

              <div style={{
                marginTop:'1rem',
                padding:'10px 12px',
                background:'rgba(210,153,34,0.08)',
                border:'1px solid rgba(210,153,34,0.15)',
                borderRadius:'8px',
                fontSize:'12px',
                color:'#d29922',
              }}>
                Editing: <strong>{editTarget.material_name}</strong> — changes will update the database immediately.
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setShowEdit(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}