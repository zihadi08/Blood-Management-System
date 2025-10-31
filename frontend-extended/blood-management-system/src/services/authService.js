import axiosInstance from '../utils/axiosInstances';

export const authService = {
  login: (credentials) => axiosInstance.post('/accounts/login/', credentials),
  register: (userData) => axiosInstance.post('/accounts/register/', userData),
  getProfile: () => axiosInstance.get('/accounts/profile/'),
  getDonorProfile: () => axiosInstance.get('/accounts/donor/profile/'),
  updateProfile: (data) => axiosInstance.put('/accounts/profile/', data),
  getDonors: (filters = {}) => {
    const params = new URLSearchParams();
    Object.keys(filters).forEach(key => {
      if (filters[key]) params.append(key, filters[key]);
    });
    return axiosInstance.get(`/accounts/donors/?${params}`);
  },
};