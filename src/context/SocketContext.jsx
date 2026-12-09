import { createContext, useContext, useEffect, useRef, useState } from "react";
import { createSocket } from "../services/socket";
import api from "../services/api";
import { useAuth } from "./AuthContext";

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [onlineIds, setOnlineIds] = useState([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [taskVersion, setTaskVersion] = useState(0); // goes up whenever any task changes
  const [toasts, setToasts] = useState([]);
  const activeChatId = useRef(null); // the person whose chat is open right now

  function pushToast(text) {
    const id = Math.random().toString(36).slice(2);
    setToasts((list) => [...list, { id, text }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 4500);
  }

  async function refreshCounts() {
    try {
      const [notes, contacts] = await Promise.all([api.get("/notifications"), api.get("/chat/contacts")]);
      setUnreadNotifications(notes.data.unread);
      setUnreadMessages(contacts.data.contacts.reduce((sum, c) => sum + c.unread, 0));
    } catch (e) {
      // ignore - counts are not critical
    }
  }

  useEffect(() => {
    if (!user) return;

    const s = createSocket();
    setSocket(s);
    refreshCounts();

    s.on("presence:update", (ids) => setOnlineIds(ids));

    s.on("notification:new", (notification) => {
      setUnreadNotifications((n) => n + 1);
      pushToast(notification.text);
    });

    s.on("message:new", (message) => {
      const fromSomeoneElse = message.from !== user._id;
      if (fromSomeoneElse && activeChatId.current !== message.from) {
        setUnreadMessages((n) => n + 1);
        pushToast("New message received");
      }
    });

    s.on("task:changed", () => setTaskVersion((v) => v + 1));

    return () => {
      s.disconnect();
      setSocket(null);
      setOnlineIds([]);
    };
  }, [user && user._id]);

  const value = {
    socket,
    onlineIds,
    unreadNotifications,
    setUnreadNotifications,
    unreadMessages,
    setUnreadMessages,
    taskVersion,
    toasts,
    pushToast,
    activeChatId,
    refreshCounts,
  };

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export function useSocket() {
  return useContext(SocketContext);
}
