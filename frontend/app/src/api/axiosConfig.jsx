
import axios from "axios";

const SESSION_DURATION = 30 * 60 * 1000;

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "",
});

let logoutTimer = null;

export const logoutUser = () => {
  if (logoutTimer) {
    clearTimeout(logoutTimer);
    logoutTimer = null;
  }

  sessionStorage.removeItem("userData");
  window.dispatchEvent(new Event("authChanged"));

  if (window.location.pathname !== "/login") {
    window.location.replace("/login");
  }
};

export const startSessionTimer = () => {
  if (logoutTimer) {
    clearTimeout(logoutTimer);
    logoutTimer = null;
  }

  const userData = JSON.parse(
    sessionStorage.getItem("userData") || "null"
  );

  if (!userData?.token || !userData?.loginTime) {
    return;
  }

  const elapsedTime = Date.now() - userData.loginTime;
  const remainingTime = SESSION_DURATION - elapsedTime;

  if (remainingTime <= 0) {
    logoutUser();
    return;
  }

  logoutTimer = setTimeout(logoutUser, remainingTime);
};

// Attach JWT token to every API request.
api.interceptors.request.use(
  (config) => {
    const userData = JSON.parse(
      sessionStorage.getItem("userData") || "null"
    );

    if (userData?.token) {
      config.headers.Authorization = `Bearer ${userData.token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Handle expired or invalid JWT tokens.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      logoutUser();
    }

    return Promise.reject(error);
  }
);

export default api;
