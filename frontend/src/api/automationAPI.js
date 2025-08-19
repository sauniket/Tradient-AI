// src/api/automationAPI.js
import api from './axios';

export const automationAPI = {
  // Get all automation tasks (auto trades, alerts, etc.)
  getAutomations: (params) => api.get('/automation', { params }),

  // Create a new automation
  createAutomation: (data) => api.post('/automation', data),

  // Update an existing automation
  updateAutomation: (automationId, data) =>
    api.put(`/automation/${automationId}`, data),

  // Delete an automation
  deleteAutomation: (automationId) =>
    api.delete(`/automation/${automationId}`),

  // Get a specific automation's details
  getAutomationDetails: (automationId) =>
    api.get(`/automation/${automationId}`),

  // Toggle automation on/off
  toggleAutomation: (automationId) =>
    api.post(`/automation/${automationId}/toggle`),

  // Run automation immediately
  runAutomation: (automationId) =>
    api.post(`/automation/${automationId}/run`),

  // Get automation logs/history
  getAutomationLogs: (automationId, params) =>
    api.get(`/automation/${automationId}/logs`, { params }),
};
