import API from './api';

export const taskService = {
  createTask: async (taskData) => {
    const response = await API.post('/tasks', taskData);
    return response.data;
  },

  getMyTasks: async (filters = {}) => {
    const response = await API.get('/tasks', { params: filters });
    return response.data.tasks;
  },

  getAllTasks: async (filters = {}) => {
    const response = await API.get('/tasks/all', { params: filters });
    return response.data.tasks;
  },

  getTaskById: async (taskId) => {
    const response = await API.get(`/tasks/${taskId}`);
    return response.data;
  },

  updateTask: async (taskId, updateData) => {
    const response = await API.put(`/tasks/${taskId}`, updateData);
    return response.data;
  },

  assignTask: async (taskId, userId, comment = '') => {
    const response = await API.post(`/tasks/${taskId}/assign/${userId}`, { comment });
    return response.data;
  }
};
