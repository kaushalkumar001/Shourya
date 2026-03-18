import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export const analysisAPI = {
  upload: async (formData, onProgress) => {
    return api.post('/analysis/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: onProgress,
    })
  },
  getById: (id) => api.get(`/analysis/${id}`),
  getHistory: () => api.get('/analysis/history'),
  downloadReport: (id) => api.get(`/analysis/${id}/report`, { responseType: 'blob' }),
}

export const casesAPI = {
  create: (data) => api.post('/cases/create', data),
  getById: (id) => api.get(`/cases/${id}`),
  list: (params) => api.get('/cases/list', { params }),
  updateStatus: (id, status) => api.put(`/cases/${id}/status`, { status }),
  addResponse: (id, response) => api.post(`/cases/${id}/response`, { response }),
}

export const fingerprintAPI = {
  upload: async (formData) => {
    return api.post('/fingerprint/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  getAll: () => api.get('/fingerprint/list'),
  compare: (id) => api.post(`/fingerprint/compare/${id}`),
}

export const adminAPI = {
  getAllCases: (params) => api.get('/admin/cases', { params }),
  getCaseDetails: (id) => api.get(`/admin/cases/${id}`),
  updateCaseStatus: (id, status, notes) => api.put(`/admin/cases/${id}`, { status, notes }),
  getStats: () => api.get('/admin/stats'),
}

export default api
