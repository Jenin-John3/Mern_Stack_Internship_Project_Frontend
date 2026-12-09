import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";
import Avatar from "../components/Avatar";
import { RoleBadge } from "../components/Badges";
import TaskRow from "../components/TaskRow";
import Loading from "../components/Loading";
import Alert from "../components/Alert";
import EmptyState from "../components/EmptyState";
import { formatDate } from "../utils/format";

export default function Profile() {
  const [data, setData] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get("/users/me/profile"), api.get("/tasks/assigned")])
      .then(([profile, assigned]) => {
        setData(profile.data);
        setTasks(assigned.data.tasks);
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  if (error) return <Alert>{error}</Alert>;
  if (!data) return <Loading />;

  const { user, counts, created } = data;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="@container card overflow-hidden">
        <div className="h-24 bg-neutral-900" />
        <div className="-mt-8 px-6 pb-6">
          <div className="inline-block rounded-full border-4 border-white">
            <Avatar name={user.name} size="lg" />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <h1 className="font-serif text-4xl">{user.name}</h1>
            <RoleBadge role={user.role} />
          </div>
          <p className="text-sm text-neutral-500">{user.title || "No job title yet"}</p>

          <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="label">Email</dt>
              <dd className="truncate">{user.email}</dd>
            </div>
            <div>
              <dt className="label">Member since</dt>
              <dd>{formatDate(user.createdAt)}</dd>
            </div>
            <div>
              <dt className="label">Last login</dt>
              <dd>{user.lastLogin ? formatDate(user.lastLogin) : "—"}</dd>
            </div>
          </dl>

          <Link to="/settings" className="btn-secondary mt-5">
            Edit profile
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-neutral-200 bg-neutral-200 sm:grid-cols-4">
        {[
          ["Assigned", counts.total],
          ["Open", counts.Pending + counts["In Progress"]],
          ["Completed", counts.Completed],
          ["Created", created],
        ].map(([label, value]) => (
          <div key={label} className="bg-white px-5 py-4">
            <p className="text-xs uppercase tracking-wider text-neutral-500">{label}</p>
            <p className="mt-1 font-serif text-4xl">{value}</p>
          </div>
        ))}
      </section>

      <section className="@container card overflow-hidden">
        <h2 className="section-title border-b border-neutral-200 px-4 py-3">My assigned tasks</h2>
        {tasks.length === 0 ? (
          <EmptyState title="All clear" text="Nothing is assigned to you right now." />
        ) : (
          <div className="divide-y divide-neutral-100">
            {tasks.map((t) => (
              <TaskRow key={t._id} task={t} showAssignee={false} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
