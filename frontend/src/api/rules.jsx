import api from './axios';

export const rulesAPI = {
  // Get user's trading rules
  getRules: (params) => api.get('/rules', { params }),
  
  // Create a new trading rule
  createRule: (data) => api.post('/rules', data),
  
  // Update a trading rule
  updateRule: (ruleId, data) => api.put(`/rules/${ruleId}`, data),
  
  // Delete a trading rule
  deleteRule: (ruleId) => api.delete(`/rules/${ruleId}`),
  
  // Get rule status
  getRuleStatus: (ruleId) => api.get(`/rules/${ruleId}/status`),
  
  // Toggle rule active status
  toggleRule: (ruleId) => api.post(`/rules/${ruleId}/toggle`),
  
  // Reset rule triggers
  resetRule: (ruleId) => api.post(`/rules/${ruleId}/reset`),
  
  // Duplicate a rule
  duplicateRule: (ruleId, name) => api.post(`/rules/${ruleId}/duplicate`, { name }),
  
  // Get rules statistics
  getStats: () => api.get('/rules/stats')
}; 