import API from './api';

export const fileService = {
  uploadFile: async (taskId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await API.post(`/files/${taskId}/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getFileVersions: async (taskId) => {
    const response = await API.get(`/files/${taskId}/versions`);
    return response.data.files;
  },

  downloadFile: async (fileId, fileName) => {
    const response = await API.get(`/files/${fileId}/download`, {
      responseType: 'blob',
    });
    
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  }
};
