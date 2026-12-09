import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import useDebounce from "../hooks/useDebounce";
import useDirectory from "../hooks/useDirectory";
import TaskRow, { TaskListHeader } from "../components/TaskRow";
import Loading from "../components/Loading";
import Alert from "../components/Alert";
import EmptyState from "../components/EmptyState";

const STATUS_TABS = ["All", "Pending", "In Progress", "Completed"];

export default function Tasks() {
  const { isAdmin } = useAuth();
  const { taskVersion } = useSocket();
  const people = useDirectory(isAdmin);

  const [tasks, setTasks] = useState(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [priority, setPriority] = useState("");
  const [sort, setSort] = useState("updated");
  const [assignedTo, setAssignedTo] = useState("");
  const debouncedSearch = useDebounce(search);

  useEffect(() => {
    const params = { search: debouncedSearch, sort };
    if (status !== "All") params.status = status;
    if (priority) params.priority = priority;
    if (assignedTo) params.assignedTo = assignedTo;

    api
      .get("/tasks", { params })
      .then((res) => {
        setTasks(res.data.tasks);
        setError("");
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, [debouncedSearch, status, priority, sort, assignedTo, taskVersion]);

  const filtersOn = search || status !== "All" || priority || assignedTo;

  function clearFilters() {
    setSearch("");
    setStatus("All");
    setPriority("");
    setAssignedTo("");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title">Tasks</h1>
          <p className="mt-1 text-sm text-neutral-500">
            {isAdmin ? "Every task in the workspace." : "Tasks assigned to you or created by you."}
          </p>
        </div>
        <Link to="/tasks/new" className="btn-primary">
          + New task
        </Link>
      </div>

      {/* Status tabs */}
      <div className="flex gap-6 border-b border-neutral-200">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setStatus(tab)}
            className={`-mb-px whitespace-nowrap border-b-2 pb-3 text-sm transition ${
              status === tab ? "border-neutral-900 font-medium text-neutral-900" : "border-transparent text-neutral-500 hover:text-neutral-900"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Search, filter, sort */}
      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400">⌕</span>
          <input className="input pl-8" placeholder="Search by title…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="input w-auto" value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Filter by priority">
          <option value="">Any priority</option>
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>
        {isAdmin && (
          <select className="input w-auto" value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)} aria-label="Filter by assignee">
            <option value="">Anyone</option>
            {people.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>
        )}
        <select className="input w-auto" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
          <option value="updated">Sort: Last updated</option>
          <option value="newest">Sort: Newest</option>
          <option value="priority">Sort: Priority</option>
          <option value="dueDate">Sort: Due date</option>
        </select>
        {filtersOn && (
          <button className="btn-ghost" onClick={clearFilters}>
            Clear
          </button>
        )}
      </div>

      <Alert>{error}</Alert>

      <section className="@container card overflow-hidden">
        {tasks === null ? (
          <Loading />
        ) : tasks.length === 0 ? (
          <EmptyState title={filtersOn ? "No matches" : "No tasks yet"} text={filtersOn ? "Try a different search or filter." : "Create a task to get started."} />
        ) : (
          <>
            <TaskListHeader />
            <div className="divide-y divide-neutral-100">
              {tasks.map((task) => (
                <TaskRow key={task._id} task={task} />
              ))}
            </div>
            <p className="border-t border-neutral-100 px-4 py-2.5 text-xs text-neutral-400">{tasks.length} task(s)</p>
          </>
        )}
      </section>
    </div>
  );
}
