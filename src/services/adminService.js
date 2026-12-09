import { apiRequest } from './api';

export const adminService = {
  getUsers: (page = 1) => apiRequest(`/admin/users?page=${page}`),
};
