import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import Avatar from "../components/Avatar";
import Loading from "../components/Loading";
import Alert from "../components/Alert";
import { formatDate } from "../utils/format";

// Admin only: everyone in the workspace, with role and active/inactive controls.
export default function Users() {
  const { user: me } = useAuth();
  const { onlineIds } = useSocket();
  const [users, setUsers] = useState(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  function load() {
    api
      .get("/users")
      .then((res) => setUsers(res.data.users))
      .catch((err) => setError(getErrorMessage(err)));
  }
  useEffect(load, []);

  async function updateUser(id, body) {
    setError("");
    try {
      const res = await api.patch(`/users/${id}`, body);
      setUsers((list) => list.map((u) => (u._id === id ? { ...u, ...res.data.user } : u)));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  if (!users) return error ? <Alert>{error}</Alert> : <Loading />;

  const shown = users.filter((u) => (u.name + u.email).toLowerCase().includes(query.toLowerCase()));
  const activeCount = users.filter((u) => u.isActive).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title">Team</h1>
          <p className="mt-1 text-sm text-neutral-500">
            {users.length} people · {activeCount} active · {onlineIds.length} online now
          </p>
        </div>
        <input className="input w-64" placeholder="Search people…" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      <Alert>{error}</Alert>

      <section className="card overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-neutral-200 text-left text-[11px] uppercase tracking-wider text-neutral-400">
              <th className="px-4 py-2.5 font-medium">Person</th>
              <th className="px-4 py-2.5 font-medium">Role</th>
              <th className="px-4 py-2.5 font-medium">Open / total tasks</th>
              <th className="px-4 py-2.5 font-medium">Joined</th>
              <th className="px-4 py-2.5 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {shown.map((u) => {
              const isMe = u._id === me._id;
              return (
                <tr key={u._id} className={u.isActive ? "" : "text-neutral-400"}>
                  <td className="px-4 py-3">
                    <Link to={`/users/${u._id}`} className="flex items-center gap-3 hover:underline">
                      <Avatar name={u.name} online={onlineIds.includes(u._id)} />
                      <span>
                        <span className="block font-medium">
                          {u.name} {isMe && <span className="text-xs font-normal text-neutral-400">(you)</span>}
                        </span>
                        <span className="block text-xs text-neutral-500">{u.email}</span>
                      </span>
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      className="rounded-md border border-neutral-300 bg-white px-2 py-1 text-sm disabled:opacity-50"
                      value={u.role}
                      disabled={isMe}
                      onChange={(e) => updateUser(u._id, { role: e.target.value })}
                      aria-label={`Role for ${u.name}`}
                    >
                      <option value="member">Member</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-neutral-600">
                    {u.openCount} / {u.taskCount}
                  </td>
                  <td className="px-4 py-3 text-neutral-500">{formatDate(u.createdAt)}</td>
                  <td className="px-4 py-3">
                    <button
                      disabled={isMe}
                      onClick={() => updateUser(u._id, { isActive: !u.isActive })}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition disabled:opacity-40 ${
                        u.isActive ? "bg-neutral-900 text-white hover:bg-neutral-700" : "border border-neutral-300 text-neutral-500 hover:border-neutral-900 hover:text-neutral-900"
                      }`}
                      title={isMe ? "You cannot deactivate yourself" : u.isActive ? "Click to deactivate" : "Click to activate"}
                    >
                      {u.isActive ? "Active" : "Inactive"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}
