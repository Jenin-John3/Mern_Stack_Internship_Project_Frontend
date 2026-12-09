import { io } from "socket.io-client";

const socketUrl = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

// Connects to VITE_API_URL in production, or same origin locally.
// The browser sends the HttpOnly cookie, and the server checks the JWT inside it.
export function createSocket() {
  const opts = { withCredentials: true, transports: ["websocket", "polling"] };
  return socketUrl ? io(socketUrl, opts) : io(opts);
}
