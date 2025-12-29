import axios from "axios";

const baseURL =
  import.meta.env.VITE_APP_ENV === 'production'
    ? 'https://yourproductiondomain.com/api'
    : 'http://localhost/githubprojectsystem/employee-management-system/ci4-backend/public/api';

const api = axios.create({
  baseURL,
  withCredentials: true,
});

// api.ts
api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const originalRequest = err.config;

    // 1. If not a 401, just pass the error through
    if (err.response?.status !== 401) return Promise.reject(err);

    // 2. DETECT THE LOOP: If we are already on the login page, 
    // or if the request that failed was /me or /refresh, STOP HERE.
    const isAuthCheck = originalRequest.url?.includes("/me") || 
                        originalRequest.url?.includes("/refresh") ||
                        window.location.pathname === "/login";

    if (isAuthCheck) {
      return Promise.reject(err); // This lets the error go to your AuthProvider catch block silently
    }

    // 3. Only if a "real" page (like /dashboard) fails 401, try to refresh
    if (!originalRequest._retry) {
      originalRequest._retry = true;
      try {
        await api.post("/refresh");
        return api(originalRequest);
      } catch (refreshErr) {
        window.location.href = "/login"; // Only redirect if refresh actually fails
        return Promise.reject(refreshErr);
      }
    }

    return Promise.reject(err);
  }
);

export default api;

