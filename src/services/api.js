import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api',
});

// Materials
export const getMaterials  = ()     => api.get('/materials');
export const addMaterial   = (data) => api.post('/materials', data);
export const updateMaterial= (id, data) => api.put(`/materials/${id}`, data);
export const deleteMaterial= (id)   => api.delete(`/materials/${id}`);

// Logs
export const getLogs       = (params) => api.get('/logs', { params });
export const searchLogs    = (id)     => api.get('/logs/search', { params: { material_id: id } });
export const addLog        = (data)   => api.post('/logs', data);

// Delivery Queue
export const getQueue      = ()     => api.get('/deliveries');
export const submitRequest = (data) => api.post('/deliveries', data);
export const processNext   = ()     => api.delete('/deliveries/process');

// Global error interceptor
api.interceptors.response.use(
  res => res,
  err => {
    const msg = err.response?.data?.error || 'Network error';
    console.error('API Error:', msg);
    return Promise.reject(new Error(msg));
  }
);

export default api;