import axios from 'axios';
import { createTraceId } from './trace';
import { tokenStorage } from './tokenStorage';
export const apiClient = axios.create({ baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api', timeout: 10000 });
apiClient.interceptors.request.use((config) => {
  const token = tokenStorage.getAccess();
  config.headers = config.headers ?? {};
  config.headers['x-trace-id'] = createTraceId();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
