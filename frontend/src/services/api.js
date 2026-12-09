import axios from "axios";
import { Capacitor } from "@capacitor/core";

const getApiBaseUrl = () => {
  const platform = Capacitor.getPlatform();
  const configuredUrl = import.meta.env.VITE_API_URL;

  if (configuredUrl) {
    return configuredUrl.replace(/\/+$/, "");
  }

  if (platform === "android") {
    return "http://10.0.2.2:4000/api";
  }

  return "http://localhost:4000/api";
};

const api = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem("rentdocs_token") ||
      localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Clear an expired/invalid session so the user can sign in again.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || "";
    const isAuthenticationRequest =
      /\/auth\/(login|register|forgot-password|reset-password)/i.test(requestUrl);
    const hasStoredToken = Boolean(
      localStorage.getItem("rentdocs_token") ||
      localStorage.getItem("token")
    );

    if (status === 401 && hasStoredToken && !isAuthenticationRequest) {
      localStorage.removeItem("rentdocs_token");
      localStorage.removeItem("token");
      localStorage.removeItem("rentdocs_user");

      if (window.location.pathname !== "/login") {
        window.location.replace("/login");
      }
    }

    return Promise.reject(error);
  }
);

export default api;
