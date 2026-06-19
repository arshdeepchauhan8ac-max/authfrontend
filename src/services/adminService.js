import API from './api';

export const adminService = {
  getUsers: async () => {
    const response = await API.get('/auth/users');
    return response.data;
  },

  getActivityLogs: async () => {
    const response = await API.get('/admin/logs');
    return response.data.logs;
  }
};
