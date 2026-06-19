import API from './api';

export const notificationService = {
  getNotifications: async () => {
    const response = await API.get('/notifications');
    return response.data.notifications;
  },

  markAsRead: async (notificationId) => {
    const response = await API.put(`/notifications/${notificationId}/read`);
    return response.data.notification;
  },

  markAllAsRead: async () => {
    const response = await API.put('/notifications/read-all');
    return response.data;
  }
};
