import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { useSocket } from "../context/SocketContext";
import { timeAgo } from "../utils/format";

// Workspace activity: loads the last 30 events, then adds new ones live.
export default function ActivityFeed({ limit = 8 }) {
  const { socket } = useSocket();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/activity")
      .then((res) => setItems(res.data.activity))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!socket) return;
    const onNew = (activity) => setItems((list) => [activity, ...list].slice(0, 30));
    socket.on("activity:new", onNew);
    return () => socket.off("activity:new", onNew);
  }, [socket]);

  if (loading) return <p className="px-5 py-6 text-sm text-neutral-400">Loading activity…</p>;
  if (items.length === 0) return <p className="px-5 py-6 text-sm text-neutral-400">No activity yet.</p>;

  return (
    <ol className="relative px-5 py-4">
      <span className="absolute bottom-6 left-[23px] top-6 w-px bg-neutral-200" aria-hidden />
      {items.slice(0, limit).map((item) => (
        <li key={item._id} className="relative flex gap-3 py-2">
          <span className="relative z-10 mt-1.5 h-2 w-2 shrink-0 rounded-full border-2 border-neutral-900 bg-white" />
          <div className="min-w-0 text-sm">
            <p className="text-neutral-700">
              <span className="font-medium text-neutral-900">{item.actor ? item.actor.name : "Someone"}</span>{" "}
              {item.task ? (
                <Link to={`/tasks/${item.task}`} className="hover:underline">
                  {item.text}
                </Link>
              ) : (
                item.text
              )}
            </p>
            <p className="text-xs text-neutral-400">{timeAgo(item.createdAt)}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
