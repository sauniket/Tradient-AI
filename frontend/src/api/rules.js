import api from './axios';

export const rulesAPI = {
  /** Get all trading rules for the user */
  getRules: (params) => api.get('/rules', { params }),

  /** Create a new trading rule */
  createRule: (data) => api.post('/rules', data),

  /** Update an existing trading rule */
  updateRule: (ruleId, data) => api.put(`/rules/${ruleId}`, data),

  /** Delete a trading rule */
  deleteRule: (ruleId) => api.delete(`/rules/${ruleId}`),

  /** Get the status of a specific trading rule */
  getRuleStatus: (ruleId) => api.get(`/rules/${ruleId}/status`),

  /** Toggle the active/inactive state of a rule */
  toggleRule: (ruleId) => api.post(`/rules/${ruleId}/toggle`),

  /** Reset triggers for a specific rule */
  resetRule: (ruleId) => api.post(`/rules/${ruleId}/reset`),

  /** Duplicate a rule with a new name */
  duplicateRule: (ruleId, name) =>
    api.post(`/rules/${ruleId}/duplicate`, { name }),

  /** Get overall rules statistics */
  getStats: () => api.get('/rules/stats'),
};
