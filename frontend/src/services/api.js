
import axios from "axios";
import { Capacitor } from "@capacitor/core";

// Select the correct backend address for each platform.
const getApiBaseUrl = () => {
  const platform = Capacitor.getPlatform();

  if (platform === "android") {
    // Android emulator connects to the Mac through ADB reverse.
    return "http://localhost:4000/api";
  }

  // Browser on Mac and iOS simulator.
  return "http://localhost:4000/api";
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
  (error) => Promise.reject(error),
);

export default api;
