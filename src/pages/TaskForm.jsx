import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import useDirectory from "../hooks/useDirectory";
import Alert from "../components/Alert";
import Loading from "../components/Loading";
import { toInputDate } from "../utils/format";

const EMPTY = { title: "", description: "", status: "Pending", priority: "Medium", dueDate: "", assignedTo: "" };

// One page for both "New task" (/tasks/new) and "Edit task" (/tasks/:id/edit).
export default function TaskForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const people = useDirectory(isAdmin);

  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(isEdit);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");

  useEffect(() => {
    if (!isEdit) return;
    api
      .get(`/tasks/${id}`)
      .then((res) => {
        const t = res.data.task;
        setForm({
          title: t.title,
          description: t.description,
          status: t.status,
          priority: t.priority,
          dueDate: toInputDate(t.dueDate),
          assignedTo: t.assignedTo ? t.assignedTo._id : "",
        });
      })
      .catch((err) => setServerError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    const found = {};
    const title = form.title.trim();
    if (title.length < 3 || title.length > 120) found.title = "Title must be 3-120 characters.";
    if (form.description.length > 4000) found.description = "Description is too long (max 4000).";
    setErrors(found);
    if (Object.keys(found).length) return;

    const body = { ...form, title };
    if (!isAdmin) delete body.assignedTo; // members cannot assign - the backend enforces this too
    else body.assignedTo = form.assignedTo || null;

    setBusy(true);
    setServerError("");
    try {
      const res = isEdit ? await api.patch(`/tasks/${id}`, body) : await api.post("/tasks", body);
      navigate(`/tasks/${res.data.task._id}`);
    } catch (err) {
      setServerError(getErrorMessage(err));
      setBusy(false);
    }
  }

  if (loading) return <Loading />;

  return (
    <div className="mx-auto max-w-2xl">
      <Link to={isEdit ? `/tasks/${id}` : "/tasks"} className="text-sm text-neutral-500 hover:text-neutral-900">
        ← Back
      </Link>
      <h1 className="page-title mt-3">{isEdit ? "Edit task" : "New task"}</h1>

      <form onSubmit={handleSubmit} className="card mt-6 space-y-5 p-6" noValidate>
        <div>
          <label className="label" htmlFor="title">Title</label>
          <input id="title" name="title" className={`input ${errors.title ? "input-error" : ""}`} placeholder="e.g. Prepare Q4 report" value={form.title} onChange={update} />
          {errors.title && <p className="mt-1.5 text-xs font-medium">{errors.title}</p>}
        </div>

        <div>
          <label className="label" htmlFor="description">Description</label>
          <textarea id="description" name="description" rows={6} className={`input resize-y ${errors.description ? "input-error" : ""}`} placeholder="What needs to be done? Add enough detail for the AI summary." value={form.description} onChange={update} />
          <div className="mt-1 flex justify-between text-xs text-neutral-400">
            <span>{errors.description}</span>
            <span>{form.description.length}/4000</span>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="status">Status</label>
            <select id="status" name="status" className="input" value={form.status} onChange={update}>
              <option>Pending</option>
              <option>In Progress</option>
              <option>Completed</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="priority">Priority</label>
            <select id="priority" name="priority" className="input" value={form.priority} onChange={update}>
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="dueDate">Due date</label>
            <input id="dueDate" name="dueDate" type="date" className="input" value={form.dueDate} onChange={update} />
          </div>
        </div>

        {isAdmin ? (
          <div>
            <label className="label" htmlFor="assignedTo">Assign to</label>
            <select id="assignedTo" name="assignedTo" className="input" value={form.assignedTo} onChange={update}>
              <option value="">Unassigned</option>
              {people.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name} {p.role === "admin" ? "(admin)" : ""}
                </option>
              ))}
            </select>
          </div>
        ) : (
          !isEdit && <p className="text-xs text-neutral-500">This task will be assigned to you. Only admins can assign tasks to others.</p>
        )}

        <Alert>{serverError}</Alert>

        <div className="flex justify-end gap-3 border-t border-neutral-100 pt-5">
          <Link to={isEdit ? `/tasks/${id}` : "/tasks"} className="btn-secondary">
            Cancel
          </Link>
          <button className="btn-primary" disabled={busy}>
            {busy ? "Saving…" : isEdit ? "Save changes" : "Create task"}
          </button>
        </div>
      </form>
    </div>
  );
}
