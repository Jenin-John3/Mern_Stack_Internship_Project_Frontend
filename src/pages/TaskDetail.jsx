import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import useDirectory from "../hooks/useDirectory";
import { StatusBadge, PriorityDots } from "../components/Badges";
import Avatar from "../components/Avatar";
import Attachments from "../components/Attachments";
import AiSummary from "../components/AiSummary";
import Loading from "../components/Loading";
import Alert from "../components/Alert";
import EmptyState from "../components/EmptyState";
import { formatDate, isOverdue, timeAgo } from "../utils/format";

function Detail({ label, children }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <dt className="text-xs uppercase tracking-wider text-neutral-500">{label}</dt>
      <dd className="text-right text-sm">{children}</dd>
    </div>
  );
}

export default function TaskDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const { taskVersion } = useSocket();
  const people = useDirectory(isAdmin);

  const [task, setTask] = useState(null);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    api
      .get(`/tasks/${id}`)
      .then((res) => {
        setTask(res.data.task);
        setError("");
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, [id, taskVersion]);

  async function patch(path, body) {
    setActionError("");
    try {
      const res = await api.patch(path, body);
      setTask(res.data.task);
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  }

  async function handleDelete() {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/tasks/${id}`);
      navigate("/tasks");
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  }

  if (error) {
    return (
      <EmptyState title="Task unavailable" text={error}>
        <Link to="/tasks" className="btn-secondary">Back to tasks</Link>
      </EmptyState>
    );
  }
  if (!task) return <Loading />;

  const overdue = isOverdue(task);

  return (
    <div>
      <Link to="/tasks" className="text-sm text-neutral-500 hover:text-neutral-900">
        ← All tasks
      </Link>

      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="page-title break-words">{task.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <StatusBadge status={task.status} />
            <PriorityDots priority={task.priority} />
            {overdue && <span className="text-xs font-semibold underline decoration-dotted">Overdue</span>}
          </div>
        </div>
        <div className="flex gap-2">
          <Link to={`/tasks/${task._id}/edit`} className="btn-secondary">
            Edit
          </Link>
          {isAdmin && (
            <button onClick={handleDelete} className="btn-secondary hover:bg-neutral-900 hover:text-white">
              Delete
            </button>
          )}
        </div>
      </div>

      {actionError && (
        <div className="mt-4">
          <Alert>{actionError}</Alert>
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="section-title mb-3">Description</h2>
            {task.description ? (
              <p className="whitespace-pre-line text-sm leading-relaxed text-neutral-700">{task.description}</p>
            ) : (
              <p className="text-sm text-neutral-400">No description yet.</p>
            )}
          </section>

          <section className="card p-6">
            <Attachments task={task} onChange={setTask} />
          </section>
        </div>

        <aside className="space-y-6">
          <section className="card px-5 py-2">
            <dl className="divide-y divide-neutral-100">
              <Detail label="Status">
                <select
                  className="rounded-md border border-neutral-300 bg-white px-2 py-1 text-sm"
                  value={task.status}
                  onChange={(e) => patch(`/tasks/${task._id}`, { status: e.target.value })}
                  aria-label="Change status"
                >
                  <option>Pending</option>
                  <option>In Progress</option>
                  <option>Completed</option>
                </select>
              </Detail>
              <Detail label="Assignee">
                {isAdmin ? (
                  <select
                    className="max-w-[170px] rounded-md border border-neutral-300 bg-white px-2 py-1 text-sm"
                    value={task.assignedTo ? task.assignedTo._id : ""}
                    onChange={(e) => patch(`/tasks/${task._id}/assign`, { assignedTo: e.target.value || null })}
                    aria-label="Assign task"
                  >
                    <option value="">Unassigned</option>
                    {people.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                ) : task.assignedTo ? (
                  <span className="inline-flex items-center gap-2">
                    <Avatar name={task.assignedTo.name} size="sm" /> {task.assignedTo.name}
                  </span>
                ) : (
                  "Unassigned"
                )}
              </Detail>
              <Detail label="Due date">{formatDate(task.dueDate)}</Detail>
              <Detail label="Priority">{task.priority}</Detail>
              <Detail label="Created by">{task.createdBy ? task.createdBy.name : "—"}</Detail>
              <Detail label="Created">{formatDate(task.createdAt)}</Detail>
              <Detail label="Updated">{timeAgo(task.updatedAt)}</Detail>
            </dl>
          </section>

          <AiSummary task={task} onSummary={(aiSummary, aiSummaryAt) => setTask({ ...task, aiSummary, aiSummaryAt })} />
        </aside>
      </div>
    </div>
  );
}
