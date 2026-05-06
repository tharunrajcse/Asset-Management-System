import axios from "axios";

export function createApiClient(token) {
  const api = axios.create({
    baseURL: "",
  });

  api.interceptors.request.use((config) => {
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  return api;
}

