import axios from "axios";

// All requests go to /api (Vite forwards them to Express).
// withCredentials sends the HttpOnly login cookie with every request.
const api = axios.create({
  baseURL: "/api",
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
