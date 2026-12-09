import { apiRequest } from './api';

export const authService = {
  signup: (details) =>
    apiRequest('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(details),
    }),

  login: (credentials) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),

  logout: () => apiRequest('/auth/logout', { method: 'POST' }),

  getCurrentUser: () => apiRequest('/auth/me'),
};
