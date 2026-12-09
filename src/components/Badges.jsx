// Status and priority shown without colours: fills, outlines and dots.

const STATUS_STYLE = {
  Pending: "border border-neutral-300 bg-white text-neutral-700",
  "In Progress": "border border-neutral-300 bg-neutral-100 text-neutral-900",
  Completed: "border border-neutral-900 bg-neutral-900 text-white",
};

const STATUS_ICON = { Pending: "○", "In Progress": "◐", Completed: "●" };

export function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[status]}`}>
      <span aria-hidden>{STATUS_ICON[status]}</span>
      {status}
    </span>
  );
}

const LEVEL = { Low: 1, Medium: 2, High: 3 };

export function PriorityDots({ priority, showLabel = true }) {
  const level = LEVEL[priority] || 1;
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap text-xs text-neutral-700" title={`${priority} priority`}>
      <span className="flex gap-0.5" aria-hidden>
        {[1, 2, 3].map((n) => (
          <span key={n} className={`h-1.5 w-1.5 rounded-full ${n <= level ? "bg-neutral-900" : "bg-neutral-300"}`} />
        ))}
      </span>
      {showLabel && <span className={priority === "High" ? "font-semibold text-neutral-900" : ""}>{priority}</span>}
    </span>
  );
}

export function RoleBadge({ role }) {
  return (
    <span
      className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
        role === "admin" ? "bg-neutral-900 text-white" : "border border-neutral-300 text-neutral-600"
      }`}
    >
      {role}
    </span>
  );
}
