import axios from "axios";

// Uses VITE_API_URL in production (e.g. Render backend), or /api locally via Vite proxy.
// withCredentials sends the HttpOnly login cookie with every request.
const apiBase = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

const api = axios.create({
  baseURL: apiBase ? `${apiBase}/api` : "/api",
  withCredentials: true,
});

// Read the error message the backend sent, or a fallback.
export function getErrorMessage(error, fallback = "Something went wrong.") {
  if (error.response && error.response.data && error.response.data.message) {
    return error.response.data.message;
  }
  if (error.request && !error.response) return "Cannot reach the server. Is the backend running?";
  return fallback;
}

export default api;
