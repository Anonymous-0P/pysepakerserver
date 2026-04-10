import axios from "axios";

const rawBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
const normalizedBaseUrl = rawBaseUrl
  ? rawBaseUrl.replace(/\/+$/, "")
  : "http://127.0.0.1:8000";
const apiBaseUrl = normalizedBaseUrl.endsWith("/api")
  ? normalizedBaseUrl
  : `${normalizedBaseUrl}/api`;

const api = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    "Content-Type": "application/json",
  },
});

// ⭐ Attach JWT automatically
api.interceptors.request.use((config) => {
  const storedAccess =
    localStorage.getItem("access_token") || localStorage.getItem("access");
  if (!localStorage.getItem("access_token") && localStorage.getItem("access")) {
    localStorage.setItem("access_token", localStorage.getItem("access"));
    localStorage.removeItem("access");
  }

  if (storedAccess) {
    config.headers.Authorization = `Bearer ${storedAccess}`;
  }

  return config;
});

export default api;
