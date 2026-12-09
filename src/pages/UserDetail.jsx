import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";
import { useSocket } from "../context/SocketContext";
import Avatar from "../components/Avatar";
import { RoleBadge } from "../components/Badges";
import TaskRow, { TaskListHeader } from "../components/TaskRow";
import Loading from "../components/Loading";
import Alert from "../components/Alert";
import EmptyState from "../components/EmptyState";
import { formatDate } from "../utils/format";

// Admin only: one person's details, their assigned tasks, and a quick way to assign more.
export default function UserDetail() {
  const { id } = useParams();
  const { onlineIds, taskVersion } = useSocket();
  const [info, setInfo] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [unassigned, setUnassigned] = useState([]);
  const [pick, setPick] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get(`/users/${id}`), api.get(`/users/${id}/tasks`), api.get("/tasks")])
      .then(([u, t, all]) => {
        setInfo(u.data);
        setTasks(t.data.tasks);
        setUnassigned(all.data.tasks.filter((task) => !task.assignedTo && task.status !== "Completed"));
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, [id, taskVersion]);

  async function assign() {
    if (!pick) return;
    try {
      await api.patch(`/tasks/${pick}/assign`, { assignedTo: id });
      setPick("");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  if (error && !info) return <Alert>{error}</Alert>;
  if (!info) return <Loading />;

  const { user, counts } = info;

  return (
    <div className="space-y-6">
      <Link to="/users" className="text-sm text-neutral-500 hover:text-neutral-900">
        ← Team
      </Link>

      <section className="card flex flex-wrap items-center gap-5 p-6">
        <Avatar name={user.name} size="lg" online={onlineIds.includes(user._id)} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h1 className="font-serif text-4xl">{user.name}</h1>
            <RoleBadge role={user.role} />
          </div>
          <p className="text-sm text-neutral-500">
            {user.email} {user.title && `· ${user.title}`}
          </p>
          <p className="mt-1 text-xs text-neutral-400">
            Joined {formatDate(user.createdAt)} · Last login {user.lastLogin ? formatDate(user.lastLogin) : "never"} ·{" "}
            {user.isActive ? "Active" : "Inactive"}
          </p>
        </div>
        <div className="flex gap-6 text-center">
          {[
            ["Pending", counts.Pending],
            ["In progress", counts["In Progress"]],
            ["Done", counts.Completed],
          ].map(([label, value]) => (
            <div key={label}>
              <p className="font-serif text-3xl leading-none">{value}</p>
              <p className="mt-1 text-[11px] uppercase tracking-wider text-neutral-500">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {user.isActive && (
        <section className="card flex flex-wrap items-end gap-3 p-5">
          <div className="min-w-[240px] flex-1">
            <label className="label" htmlFor="pick">Assign an open, unassigned task</label>
            <select id="pick" className="input" value={pick} onChange={(e) => setPick(e.target.value)}>
              <option value="">{unassigned.length ? "Choose a task…" : "No unassigned tasks"}</option>
              {unassigned.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.title}
                </option>
              ))}
            </select>
          </div>
          <button className="btn-primary" onClick={assign} disabled={!pick}>
            Assign
          </button>
        </section>
      )}

      <Alert>{info && error}</Alert>

      <section className="@container card overflow-hidden">
        <h2 className="section-title border-b border-neutral-200 px-4 py-3">Assigned tasks ({tasks.length})</h2>
        {tasks.length === 0 ? (
          <EmptyState title="Nothing assigned" text="Tasks assigned to this person will show here." />
        ) : (
          <>
            <TaskListHeader showAssignee={false} />
            <div className="divide-y divide-neutral-100">
              {tasks.map((t) => (
                <TaskRow key={t._id} task={t} showAssignee={false} />
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
