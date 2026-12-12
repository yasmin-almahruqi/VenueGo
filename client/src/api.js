import axios from 'axios';

// Address of the back end (the Express server)
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// Sends the login token with every request (A-M1F3)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = 'Bearer ' + token;
  }
  return config;
});

// Reads the error message sent by the server
export function getError(error) {
  return error?.response?.data?.message || 'Could not reach the server. Please check that it is running.';
}

export default api;
