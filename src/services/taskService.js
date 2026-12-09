import { apiRequest } from './api';

export const taskService = {
  getTasks: (filters = {}) => {
    const query = new URLSearchParams();
    if (filters.status && filters.status !== 'all') query.set('status', filters.status);
    if (filters.priority) query.set('priority', filters.priority);
    const queryString = query.toString();
    return apiRequest(`/tasks${queryString ? `?${queryString}` : ''}`);
  },

  getTask: (id) => apiRequest(`/tasks/${id}`),

  createTask: (details) =>
    apiRequest('/tasks', {
      method: 'POST',
      body: JSON.stringify(details),
    }),

  updateTask: (id, changes) =>
    apiRequest(`/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(changes),
    }),

  deleteTask: (id) => apiRequest(`/tasks/${id}`, { method: 'DELETE' }),

  getActivity: () => apiRequest('/tasks/activity'),

  uploadAttachments: (id, files) => {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    return apiRequest(`/tasks/${id}/attachments`, {
      method: 'POST',
      body: formData,
    });
  },

  deleteAttachment: (taskId, attachmentId) =>
    apiRequest(`/tasks/${taskId}/attachments/${attachmentId}`, {
      method: 'DELETE',
    }),
};
