import { useEffect, useRef, useState } from "react";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import Avatar from "../components/Avatar";
import Alert from "../components/Alert";
import EmptyState from "../components/EmptyState";
import { formatTime } from "../utils/format";

// Private 1-to-1 chat. History comes from the REST API, new messages arrive through Socket.IO.
export default function Messages() {
  const { user } = useAuth();
  const { socket, onlineIds, activeChatId, setUnreadMessages } = useSocket();
  const [contacts, setContacts] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const bottomRef = useRef(null);

  function loadContacts() {
    api
      .get("/chat/contacts")
      .then((res) => {
        setContacts(res.data.contacts);
        setUnreadMessages(res.data.contacts.reduce((sum, c) => sum + c.unread, 0));
      })
      .catch((err) => setError(getErrorMessage(err)));
  }

  useEffect(loadContacts, []);

  // Open a conversation
  useEffect(() => {
    activeChatId.current = selected ? selected._id : null;
    if (!selected) return;
    api
      .get(`/chat/${selected._id}`)
      .then((res) => {
        setMessages(res.data.messages);
        loadContacts(); // unread count for this person is now 0
      })
      .catch((err) => setError(getErrorMessage(err)));
    return () => {
      activeChatId.current = null;
    };
  }, [selected && selected._id]);

  // Live messages
  useEffect(() => {
    if (!socket) return;
    const onMessage = (message) => {
      const otherId = message.from === user._id ? message.to : message.from;
      if (selected && otherId === selected._id) {
        setMessages((list) => (list.some((m) => m._id === message._id) ? list : [...list, message]));
        if (message.from === selected._id) socket.emit("message:read", selected._id);
      } else {
        setContacts((list) => list.map((c) => (c._id === message.from ? { ...c, unread: c.unread + 1 } : c)));
      }
    };
    socket.on("message:new", onMessage);
    return () => socket.off("message:new", onMessage);
  }, [socket, selected]);

  useEffect(() => {
    if (bottomRef.current) bottomRef.current.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function send(e) {
    e.preventDefault();
    const clean = text.trim();
    if (!clean || !socket || !selected) return;
    socket.emit("message:send", { to: selected._id, text: clean }, (reply) => {
      if (reply && reply.error) setError(reply.error);
    });
    setText("");
  }

  const isOnline = (id) => onlineIds.includes(id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Messages</h1>
        <p className="mt-1 text-sm text-neutral-500">Private conversations with your team. Delivered instantly.</p>
      </div>

      <Alert>{error}</Alert>

      <section className="card grid h-[calc(100vh-260px)] min-h-[460px] overflow-hidden md:grid-cols-[280px_1fr]">
        {/* People list */}
        <aside className={`overflow-y-auto border-neutral-200 md:border-r ${selected ? "hidden md:block" : ""}`}>
          {contacts.length === 0 ? (
            <p className="p-5 text-sm text-neutral-400">No one else is in the workspace yet.</p>
          ) : (
            contacts
              .slice()
              .sort((a, b) => isOnline(b._id) - isOnline(a._id))
              .map((c) => (
                <button
                  key={c._id}
                  onClick={() => setSelected(c)}
                  className={`flex w-full items-center gap-3 border-b border-neutral-100 px-4 py-3 text-left transition ${
                    selected && selected._id === c._id ? "bg-neutral-100" : "hover:bg-neutral-50"
                  }`}
                >
                  <Avatar name={c.name} online={isOnline(c._id)} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{c.name}</span>
                    <span className="block text-xs text-neutral-500">{isOnline(c._id) ? "Online" : "Offline"}</span>
                  </span>
                  {c.unread > 0 && (
                    <span className="rounded-full bg-neutral-900 px-1.5 text-[10px] font-semibold leading-[18px] text-white">{c.unread}</span>
                  )}
                </button>
              ))
          )}
        </aside>

        {/* Conversation */}
        <div className={`flex min-h-0 flex-col ${selected ? "" : "hidden md:flex"}`}>
          {!selected ? (
            <div className="flex flex-1 items-center justify-center">
              <EmptyState title="Pick a conversation" text="Choose someone on the left to start chatting." />
            </div>
          ) : (
            <>
              <header className="flex items-center gap-3 border-b border-neutral-200 px-4 py-3">
                <button onClick={() => setSelected(null)} className="btn-ghost px-2 py-1 md:hidden" aria-label="Back">
                  ←
                </button>
                <Avatar name={selected.name} online={isOnline(selected._id)} />
                <div>
                  <p className="text-sm font-medium">{selected.name}</p>
                  <p className="text-xs text-neutral-500">{isOnline(selected._id) ? "Online now" : "Offline · they will see it later"}</p>
                </div>
              </header>

              <div className="flex-1 space-y-2 overflow-y-auto bg-neutral-50 px-4 py-5">
                {messages.length === 0 && <p className="text-center text-sm text-neutral-400">No messages yet. Say hello.</p>}
                {messages.map((m) => {
                  const mine = m.from === user._id;
                  return (
                    <div key={m._id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[75%] rounded-2xl px-3.5 py-2 text-sm ${
                          mine ? "rounded-br-sm bg-neutral-900 text-white" : "rounded-bl-sm border border-neutral-200 bg-white"
                        }`}
                      >
                        <p className="whitespace-pre-wrap break-words">{m.text}</p>
                        <p className={`mt-1 text-right text-[10px] ${mine ? "text-neutral-400" : "text-neutral-400"}`}>{formatTime(m.createdAt)}</p>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              <form onSubmit={send} className="flex gap-2 border-t border-neutral-200 p-3">
                <input
                  className="input"
                  placeholder={`Message ${selected.name.split(" ")[0]}…`}
                  value={text}
                  maxLength={2000}
                  onChange={(e) => setText(e.target.value)}
                />
                <button className="btn-primary" disabled={!text.trim() || !socket}>
                  Send
                </button>
              </form>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
