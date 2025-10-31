import axios from 'axios';

const BASE_URL = 'https://zihadi07.pythonanywhere.com/api';

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

const getStoredTokens = () => ({
  accessToken: localStorage.getItem('token'),
  refreshToken: localStorage.getItem('refreshToken'),
});

const setStoredTokens = (accessToken, refreshToken = null) => {
  if (accessToken) localStorage.setItem('token', accessToken);
  if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
};

const clearStoredTokens = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('refreshToken');
};

axiosInstance.interceptors.request.use(
  (config) => {
    const { accessToken } = getStoredTokens();
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const { refreshToken } = getStoredTokens();
        if (!refreshToken) throw new Error('No refresh token');

        const response = await axios.post(`${BASE_URL}/auth/token/refresh/`, {
          refresh: refreshToken,
        });

        const { access } = response.data;
        setStoredTokens(access);
        originalRequest.headers.Authorization = `Bearer ${access}`;
        
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        clearStoredTokens();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
export { getStoredTokens, setStoredTokens, clearStoredTokens };