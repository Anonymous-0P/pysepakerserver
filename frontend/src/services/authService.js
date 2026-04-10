import api from "./api";

/* =========================
   LOGIN USER (ROLE BASED)
========================= */
export const loginUser = async (credentials) => {
  const response = await api.post("/users/login/", credentials);

  const data = response.data;

  const accessToken = data.access_token || data.access;
  const refreshToken = data.refresh_token || data.refresh;

  // ⭐ save tokens (standardized keys)
  if (accessToken) {
    localStorage.setItem("access_token", accessToken);
    localStorage.removeItem("access");
  }
  if (refreshToken) {
    localStorage.setItem("refresh_token", refreshToken);
    localStorage.removeItem("refresh");
  }

  // ⭐ save role (MOST IMPORTANT)
  if (data.role) {
    localStorage.setItem("role", data.role);
  } else if (data.is_superuser) {
    localStorage.setItem("role", "admin");
  } else {
    localStorage.setItem("role", "user");
  }

  return data;
};

/* =========================
   REGISTER
========================= */
export const registerUser = async (data) => {
  const response = await api.post("/users/register/", data);
  return response.data;
};
