import { useState, useEffect, useCallback } from 'react';
import { getLogs, searchLogs, addLog } from '../../services/api';

const SORT_OPTIONS = [
  { value:'byDateDesc',     label:'Newest first'      },
  { value:'byDateAsc',      label:'Oldest first'      },
  { value:'byQuantityDesc', label:'Highest quantity'  },
  { value:'byQuantityAsc',  label:'Lowest quantity'   },
];

const LIMIT_OPTIONS = [50, 100, 200, 500];
const EMPTY_FORM = { site_id:'', material_id:'', quantity_used:'', log_date:'', recorded_by:'' };

function validate(form) {
  const errors = {};
  const siteId = parseInt(form.site_id);
  const matId  = parseInt(form.material_id);
  const qty    = parseInt(form.quantity_used);

  if (!form.site_id || isNaN(siteId) || siteId < 1 || siteId > 5)
    errors.site_id = 'Site ID must be a whole number between 1 and 5.';

  if (!form.material_id || isNaN(matId) || matId < 1 || matId > 6)
    errors.material_id = 'Material ID must be a whole number between 1 and 6.';

  if (!form.quantity_used || isNaN(qty) || qty < 1 || qty > 99999)
    errors.quantity_used = 'Quantity must be between 1 and 99,999.';

  if (!form.log_date) {
    errors.log_date = 'Please select a date.';
  } else {
    const parts = form.log_date.split('-');
    const year  = parseInt(parts[0]);
    const entered = new Date(form.log_date);
    const today   = new Date();
    today.setHours(23, 59, 59, 999);
    const minDate = new Date('2000-01-01');

    if (parts[0].length !== 4 || year < 2000 || year > new Date().getFullYear())
      errors.log_date = `Year must be between 2000 and ${new Date().getFullYear()}.`;
    else if (isNaN(entered.getTime()))
      errors.log_date = 'Invalid date. Please select a valid date.';
    else if (entered > today)
      errors.log_date = 'Date cannot be in the future.';
    else if (entered < minDate)
      errors.log_date = 'Date cannot be before 1 Jan 2000.';
  }

  if (!form.recorded_by.trim())
    errors.recorded_by = 'Recorded by is required.';
  else if (form.recorded_by.trim().length < 2)
    errors.recorded_by = 'Name must be at least 2 characters.';
  else if (form.recorded_by.trim().length > 100)
    errors.recorded_by = 'Name cannot exceed 100 characters.';
  else if (!/^[a-zA-Z\s'-]+$/.test(form.recorded_by.trim()))
    errors.recorded_by = 'Name can only contain letters, spaces, hyphens, and apostrophes.';

  return errors;
}

export default function LogsTable() {
  const [logs,       setLogs      ] = useState([]);
  const [loading,    setLoading   ] = useState(true);
  const [error,      setError     ] = useState(null);
  const [success,    setSuccess   ] = useState(null);
  const [sortBy,     setSortBy    ] = useState('byDateDesc');
  const [limit,      setLimit     ] = useState(200);
  const [search,     setSearch    ] = useState('');
  const [searchInput,setSearchInput] = useState('');
  const [showModal,  setShowModal ] = useState(false);
  const [form,       setForm      ] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const fetchLogs = useCallback(async (overrideSortBy, overrideSearch) => {
    const activeSortBy = overrideSortBy !== undefined ? overrideSortBy : sortBy;
    const activeSearch = overrideSearch !== undefined ? overrideSearch : search;
    try {
      setLoading(true);
      setError(null);
      let res;
      if (activeSearch.trim() !== '') {
        const id = parseInt(activeSearch.trim());
        if (isNaN(id) || id < 1 || id > 6) {
          setError('Search value must be a material ID between 1 and 6.');
          setLogs([]);
          return;
        }
        res = await searchLogs(id);
        const results = res.data.data || [];
        const sorted  = [...results].sort((a, b) => {
          if (activeSortBy === 'byDateAsc')      return new Date(a.log_date) - new Date(b.log_date);
          if (activeSortBy === 'byQuantityDesc') return b.quantity_used - a.quantity_used;
          if (activeSortBy === 'byQuantityAsc')  return a.quantity_used - b.quantity_used;
          return new Date(b.log_date) - new Date(a.log_date);
        });
        setLogs(sorted);
      } else {
        res = await getLogs({ sortBy: activeSortBy, limit });
        setLogs(res.data.data || []);
      }
    } catch {
      setError('Failed to load logs. Make sure your backend is running.');
    } finally {
      setLoading(false);
    }
  }, [sortBy, limit, search]);

  useEffect(() => {
    const t = setTimeout(() => fetchLogs(), 300);
    return () => clearTimeout(t);
  }, [fetchLogs]);

  const handleSortChange = (newSort) => {
    setSortBy(newSort);
    fetchLogs(newSort, search);
  };

  const handleSearchCommit = () => {
    setSearch(searchInput);
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter') handleSearchCommit();
  };

  const clearSearch = () => {
    setSearchInput('');
    setSearch('');
  };

  const showMsg = (msg) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(null), 4000);
  };

  const handleFieldChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (formErrors[field]) setFormErrors(prev => ({ ...prev, [field]: null }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validate(form);
    if (Object.keys(errors).length > 0) { setFormErrors(errors); return; }
    try {
      setSubmitting(true);
      await addLog({
        site_id:       parseInt(form.site_id),
        material_id:   parseInt(form.material_id),
        quantity_used: parseInt(form.quantity_used),
        log_date:      form.log_date,
        recorded_by:   form.recorded_by.trim(),
      });
      setForm(EMPTY_FORM);
      setFormErrors({});
      setShowModal(false);
      setSearch('');
      setSearchInput('');
      setSortBy('byDateDesc');
      showMsg('Log entry added successfully. Showing newest first.');
      await fetchLogs('byDateDesc', '');
    } catch (err) {
      setFormErrors({ submit: err.message || 'Failed to add log. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  const closeModal = () => {
    if (submitting) return;
    setShowModal(false);
    setForm(EMPTY_FORM);
    setFormErrors({});
  };

  const today = new Date().toISOString().split('T')[0];
  const isSearching = search.trim() !== '';

  return (
    <div>
      <div className="page-header">
        <h2>Consumption Logs</h2>
        <p>Search and sort through construction material usage records</p>
      </div>

      {error   && <div className="alert alert-error"  >{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card">
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'1rem', flexWrap:'wrap', gap:'10px' }}>

          <div style={{ display:'flex', gap:'8px', flexWrap:'wrap', alignItems:'center', flex:1 }}>

            {/* Search input — press Enter or click Search */}
            <div style={{ display:'flex', gap:'0' }}>
              <input
                type="number"
                placeholder="Material ID (1–6)..."
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                min="1" max="6"
                style={{
                  width:'190px',
                  borderRadius:'8px 0 0 8px',
                  borderRight:'none',
                }}
              />
              <button
                onClick={handleSearchCommit}
                style={{
                  borderRadius:'0 8px 8px 0',
                  padding:'9px 14px',
                  fontSize:'12px',
                  background:'#21262d',
                  borderLeft:'none',
                  border:'1px solid #30363d',
                }}
              >
                Search
              </button>
            </div>

            {/* Sort — works BOTH with and without search */}
            <select
              value={sortBy}
              onChange={e => handleSortChange(e.target.value)}
            >
              {SORT_OPTIONS.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>

            {/* Limit — only when not searching */}
            {!isSearching && (
              <select value={limit} onChange={e => setLimit(parseInt(e.target.value))}>
                {LIMIT_OPTIONS.map(l => (
                  <option key={l} value={l}>{l} rows</option>
                ))}
              </select>
            )}

            {isSearching && (
              <button onClick={clearSearch} style={{ fontSize:'12px', padding:'7px 12px' }}>
                Clear search
              </button>
            )}
          </div>

          <button className="btn-primary" onClick={() => setShowModal(true)}>
            + New Log Entry
          </button>
        </div>

        <p style={{ color:'#484f58', fontSize:'12px', marginBottom:'12px' }}>
          {isSearching
            ? `Binary search — material ID "${search}": ${logs.length} records found — sorted by ${SORT_OPTIONS.find(o=>o.value===sortBy)?.label}`
            : `Showing ${logs.length} of ${logs.length} records — sorted by ${SORT_OPTIONS.find(o=>o.value===sortBy)?.label}`
          }
        </p>

        {loading ? (
          <p style={{ color:'#484f58', padding:'1rem 0' }}>Loading logs...</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Log ID</th>
                  <th>Date</th>
                  <th>Site</th>
                  <th>Material</th>
                  <th>Quantity Used</th>
                  <th>Recorded By</th>
                </tr>
              </thead>
              <tbody>
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign:'center', color:'#484f58', padding:'2.5rem' }}>
                      {isSearching ? `No logs found for material ID "${search}".` : 'No logs found.'}
                    </td>
                  </tr>
                ) : (
                  logs.map((l, idx) => (
                    <tr key={l.log_id}>
                      <td style={{ color:'#484f58', fontSize:'12px' }}>{l.log_id}</td>
                      <td style={{ whiteSpace:'nowrap' }}>
                        {new Date(l.log_date).toLocaleDateString('en-GB', {
                          day:'2-digit', month:'short', year:'numeric'
                        })}
                        {idx === 0 && sortBy === 'byDateDesc' && !isSearching && (
                          <span style={{
                            marginLeft:'6px',
                            fontSize:'10px',
                            background:'rgba(63,185,80,0.15)',
                            color:'#3fb950',
                            padding:'1px 6px',
                            borderRadius:'4px',
                            border:'1px solid rgba(63,185,80,0.2)',
                          }}>
                            latest
                          </span>
                        )}
                      </td>
                      <td>
                        <span style={{
                          background:'rgba(88,166,255,0.1)',
                          color:'#58a6ff',
                          padding:'2px 8px',
                          borderRadius:'4px',
                          fontSize:'12px',
                          fontWeight:'500',
                        }}>
                          Site {l.site_id}
                        </span>
                      </td>
                      <td>
                        <span style={{
                          background:'rgba(163,113,247,0.1)',
                          color:'#a371f7',
                          padding:'2px 8px',
                          borderRadius:'4px',
                          fontSize:'12px',
                          fontWeight:'500',
                        }}>
                          Mat {l.material_id}
                        </span>
                      </td>
                      <td style={{ color:'#f0f6fc', fontWeight:'600' }}>
                        {Number(l.quantity_used).toLocaleString()}
                      </td>
                      <td style={{ color:'#7d8590' }}>{l.recorded_by}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" style={{ maxWidth:'500px' }} onClick={e => e.stopPropagation()}>
            <h3>New Log Entry</h3>

            <form onSubmit={handleSubmit} noValidate>
              <div style={{ display:'flex', flexDirection:'column', gap:'14px' }}>

                {formErrors.submit && (
                  <div className="alert alert-error" style={{ margin:0 }}>
                    {formErrors.submit}
                  </div>
                )}

                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px' }}>
                  <div>
                    <label style={labelStyle}>Site ID <Req /></label>
                    <input
                      type="number" min="1" max="5" placeholder="1 – 5"
                      value={form.site_id}
                      onChange={e => handleFieldChange('site_id', e.target.value)}
                      style={{ width:'100%', borderColor: formErrors.site_id ? '#f85149' : undefined }}
                    />
                    {formErrors.site_id
                      ? <p style={errStyle}>{formErrors.site_id}</p>
                      : <p style={hintStyle}>Available sites: 1 – 5</p>
                    }
                  </div>

                  <div>
                    <label style={labelStyle}>Material ID <Req /></label>
                    <input
                      type="number" min="1" max="6" placeholder="1 – 6"
                      value={form.material_id}
                      onChange={e => handleFieldChange('material_id', e.target.value)}
                      style={{ width:'100%', borderColor: formErrors.material_id ? '#f85149' : undefined }}
                    />
                    {formErrors.material_id
                      ? <p style={errStyle}>{formErrors.material_id}</p>
                      : <p style={hintStyle}>Available materials: 1 – 6</p>
                    }
                  </div>
                </div>

                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px' }}>
                  <div>
                    <label style={labelStyle}>Quantity Used <Req /></label>
                    <input
                      type="number" min="1" max="99999" placeholder="e.g. 150"
                      value={form.quantity_used}
                      onChange={e => handleFieldChange('quantity_used', e.target.value)}
                      style={{ width:'100%', borderColor: formErrors.quantity_used ? '#f85149' : undefined }}
                    />
                    {formErrors.quantity_used
                      ? <p style={errStyle}>{formErrors.quantity_used}</p>
                      : <p style={hintStyle}>Max: 99,999</p>
                    }
                  </div>

                  <div>
                    <label style={labelStyle}>Log Date <Req /></label>
                    <input
                      type="date"
                      min="2000-01-01"
                      max={today}
                      value={form.log_date}
                      onChange={e => handleFieldChange('log_date', e.target.value)}
                      style={{ width:'100%', borderColor: formErrors.log_date ? '#f85149' : undefined }}
                    />
                    {formErrors.log_date
                      ? <p style={errStyle}>{formErrors.log_date}</p>
                      : <p style={hintStyle}>Between 01 Jan 2000 and today</p>
                    }
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>Recorded By <Req /></label>
                  <input
                    type="text"
                    placeholder="Full name of site manager"
                    value={form.recorded_by}
                    onChange={e => handleFieldChange('recorded_by', e.target.value)}
                    maxLength={100}
                    style={{ width:'100%', borderColor: formErrors.recorded_by ? '#f85149' : undefined }}
                  />
                  {formErrors.recorded_by
                    ? <p style={errStyle}>{formErrors.recorded_by}</p>
                    : <p style={hintStyle}>{form.recorded_by.length}/100 — letters, spaces, hyphens only</p>
                  }
                </div>

              </div>

              <div className="modal-footer">
                <button type="button" onClick={closeModal} disabled={submitting}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? 'Saving...' : 'Add Log Entry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const Req = () => <span style={{ color:'#f85149', marginLeft:'2px' }}>*</span>;

const labelStyle = {
  display:'block', fontSize:'12px', color:'#7d8590',
  marginBottom:'5px', fontWeight:'500',
};
const errStyle  = { fontSize:'11px', color:'#f85149', marginTop:'4px' };
const hintStyle = { fontSize:'11px', color:'#484f58', marginTop:'4px' };