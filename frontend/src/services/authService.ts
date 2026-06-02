import api from './api';

export const authService = {
  login: async (email, password) => {
    const response = await api.post('/investor/login', { email, password });
    return response.data;
  },

  register: async (userData) => {
    const response = await api.post('/investor/register', userData);
    return response.data;
  },
};

export default authService;
