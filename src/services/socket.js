import { io } from "socket.io-client";

// Connects to the same origin. The browser sends the HttpOnly cookie,
// and the server checks the JWT inside it before accepting the socket.
export function createSocket() {
  return io({ withCredentials: true, transports: ["websocket", "polling"] });
}
