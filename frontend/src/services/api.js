
import axios from "axios";
import { Capacitor } from "@capacitor/core";

const getApiBaseUrl = () => {
  const platform = Capacitor.getPlatform();

  // Use environment variable when provided.
  const configuredUrl = import.meta.env.VITE_API_URL;

  if (configuredUrl) {
    return configuredUrl.replace(/\/+$/, "");
  }

  // Android emulator
  if (platform === "android") {
    return "http://10.0.2.2:4000/api";
  }

  // Local browser and iOS simulator
  return import.meta.env.VITE_API_URL || "http://localhost:4000/api";
};

const api = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach the logged-in user's token.
api.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("rentdocs_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
