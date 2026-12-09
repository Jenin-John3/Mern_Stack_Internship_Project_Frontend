import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";
import { useSocket } from "../context/SocketContext";
import Loading from "../components/Loading";
import Alert from "../components/Alert";
import EmptyState from "../components/EmptyState";
import ActivityFeed from "../components/ActivityFeed";
import { timeAgo } from "../utils/format";

export default function Notifications() {
  const { socket, setUnreadNotifications } = useSocket();
  const navigate = useNavigate();
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/notifications")
      .then((res) => setItems(res.data.notifications))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  // New notifications appear at the top while this page is open
  useEffect(() => {
    if (!socket) return;
    const onNew = (n) => setItems((list) => [n, ...(list || [])]);
    socket.on("notification:new", onNew);
    return () => socket.off("notification:new", onNew);
  }, [socket]);

  async function markAllRead() {
    await api.patch("/notifications/read-all");
    setItems((list) => list.map((n) => ({ ...n, read: true })));
    setUnreadNotifications(0);
  }

  async function open(n) {
    if (!n.read) {
      await api.patch(`/notifications/${n._id}/read`).catch(() => {});
      setItems((list) => list.map((x) => (x._id === n._id ? { ...x, read: true } : x)));
      setUnreadNotifications((count) => Math.max(0, count - 1));
    }
    if (n.task) navigate(`/tasks/${n.task}`);
  }

  if (error) return <Alert>{error}</Alert>;
  if (!items) return <Loading />;

  const unread = items.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="mt-1 text-sm text-neutral-500">{unread ? `${unread} unread` : "You're all caught up."}</p>
        </div>
        {unread > 0 && (
          <button onClick={markAllRead} className="btn-secondary">
            Mark all as read
          </button>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <section className="card overflow-hidden">
          {items.length === 0 ? (
            <EmptyState title="No notifications" text="You'll be notified when tasks are assigned to you or updated." />
          ) : (
            <ul className="divide-y divide-neutral-100">
              {items.map((n) => (
                <li key={n._id}>
                  <button onClick={() => open(n)} className="flex w-full items-start gap-3 px-5 py-4 text-left hover:bg-neutral-50">
                    <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read ? "border border-neutral-300" : "bg-neutral-900"}`} />
                    <span className="flex-1">
                      <span className={`block text-sm ${n.read ? "text-neutral-500" : "font-medium text-neutral-900"}`}>{n.text}</span>
                      <span className="text-xs text-neutral-400">{timeAgo(n.createdAt)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card h-fit">
          <h2 className="section-title border-b border-neutral-200 px-5 py-3">Workspace activity</h2>
          <ActivityFeed limit={15} />
        </section>
      </div>
    </div>
  );
}
