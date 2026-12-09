import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import TaskRow from "../components/TaskRow";
import ActivityFeed from "../components/ActivityFeed";
import Loading from "../components/Loading";
import Alert from "../components/Alert";
import EmptyState from "../components/EmptyState";
import { PriorityDots } from "../components/Badges";
import { greeting, formatShortDate } from "../utils/format";

function Stat({ label, value, note }) {
  return (
    <div className="bg-white px-5 py-5">
      <p className="text-xs font-medium uppercase tracking-wider text-neutral-500">{label}</p>
      <p className="mt-2 font-serif text-5xl leading-none">{value}</p>
      {note && <p className="mt-2 text-xs text-neutral-400">{note}</p>}
    </div>
  );
}

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const { taskVersion } = useSocket();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  // Reload whenever a task changes anywhere (taskVersion goes up from Socket.IO)
  useEffect(() => {
    api
      .get("/tasks/stats")
      .then((res) => setData(res.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, [taskVersion]);

  if (error) return <Alert>{error}</Alert>;
  if (!data) return <Loading />;

  const { counts, recent, upcoming, overdue, workspace } = data;
  const done = counts.total ? Math.round((counts.Completed / counts.total) * 100) : 0;
  const today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-neutral-500">{today}</p>
          <h1 className="page-title">
            {greeting()}, {user.name.split(" ")[0]}.
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            {isAdmin ? "Here is how the whole workspace is doing." : "Here is the work assigned to you or created by you."}
          </p>
        </div>
        <Link to="/tasks/new" className="btn-primary">
          + New task
        </Link>
      </div>

      {/* Numbers in one strip */}
      <section className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-neutral-200 bg-neutral-200 lg:grid-cols-4">
        <Stat label="Total" value={counts.total} note={`${done}% completed`} />
        <Stat label="Pending" value={counts.Pending} note={overdue ? `${overdue} overdue` : "Nothing overdue"} />
        <Stat label="In progress" value={counts["In Progress"]} />
        <Stat label="Completed" value={counts.Completed} />
      </section>

      {/* Progress line */}
      <div>
        <div className="mb-2 flex justify-between text-xs text-neutral-500">
          <span>Progress</span>
          <span>{done}%</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-neutral-200">
          <div className="h-full rounded-full bg-neutral-900 transition-all" style={{ width: `${done}%` }} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <section className="@container card overflow-hidden">
            <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3">
              <h2 className="section-title">Recently updated</h2>
              <Link to="/tasks" className="text-xs text-neutral-500 hover:text-neutral-900">
                View all →
              </Link>
            </div>
            {recent.length === 0 ? (
              <EmptyState title="No tasks yet" text="Create your first task to get started.">
                <Link to="/tasks/new" className="btn-primary">New task</Link>
              </EmptyState>
            ) : (
              <div className="divide-y divide-neutral-100">
                {recent.map((task) => (
                  <TaskRow key={task._id} task={task} />
                ))}
              </div>
            )}
          </section>

          {isAdmin && workspace && (
            <section className="card p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="section-title">Team workload</h2>
                <span className="text-xs text-neutral-500">
                  {workspace.activeUsers} active of {workspace.totalUsers} users · {workspace.unassigned} unassigned open tasks
                </span>
              </div>
              {workspace.workload.length === 0 ? (
                <p className="text-sm text-neutral-400">No open assigned tasks.</p>
              ) : (
                <div className="space-y-3">
                  {workspace.workload.map((row) => {
                    const max = workspace.workload[0].open;
                    return (
                      <div key={row._id} className="grid grid-cols-[120px_1fr_24px] items-center gap-3 text-sm">
                        <span className="truncate text-neutral-700">{row.name}</span>
                        <div className="h-2 rounded-full bg-neutral-100">
                          <div className="h-full rounded-full bg-neutral-900" style={{ width: `${(row.open / max) * 100}%` }} />
                        </div>
                        <span className="text-right text-xs text-neutral-500">{row.open}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </div>

        <div className="space-y-6">
          <section className="card">
            <h2 className="section-title border-b border-neutral-200 px-5 py-3">Upcoming deadlines</h2>
            {upcoming.length === 0 ? (
              <p className="px-5 py-6 text-sm text-neutral-400">No upcoming deadlines.</p>
            ) : (
              <ul className="divide-y divide-neutral-100">
                {upcoming.map((task) => (
                  <li key={task._id}>
                    <Link to={`/tasks/${task._id}`} className="flex items-center gap-4 px-5 py-3 hover:bg-neutral-50">
                      <span className="w-12 shrink-0 text-center">
                        <span className="block font-serif text-2xl leading-none">{new Date(task.dueDate).getDate()}</span>
                        <span className="text-[10px] uppercase tracking-wider text-neutral-500">
                          {formatShortDate(task.dueDate).split(" ")[1]}
                        </span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm">{task.title}</span>
                        <PriorityDots priority={task.priority} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card">
            <h2 className="section-title border-b border-neutral-200 px-5 py-3">Activity</h2>
            <ActivityFeed />
          </section>
        </div>
      </div>
    </div>
  );
}
