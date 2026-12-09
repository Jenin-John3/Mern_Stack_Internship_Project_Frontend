import { Link } from "react-router-dom";
import { StatusBadge, PriorityDots } from "./Badges";
import Avatar from "./Avatar";
import { formatShortDate, isOverdue } from "../utils/format";

// One task line used in lists. On phones it stacks, on desktop it becomes a row.
export default function TaskRow({ task, showAssignee = true }) {
  const overdue = isOverdue(task);
  return (
    <Link
      to={`/tasks/${task._id}`}
      className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-4 py-3.5 transition hover:bg-neutral-50 @2xl:grid-cols-[1fr_120px_100px_90px_140px]"
    >
      <div className="min-w-0">
        <p className={`truncate text-sm font-medium ${task.status === "Completed" ? "text-neutral-400 line-through" : ""}`}>
          {task.title}
        </p>
        {task.attachments && task.attachments.length > 0 && (
          <p className="mt-0.5 text-xs text-neutral-400">{task.attachments.length} attachment(s)</p>
        )}
      </div>
      <div className="justify-self-end @2xl:justify-self-start">
        <StatusBadge status={task.status} />
      </div>
      <PriorityDots priority={task.priority} />
      <span className={`text-xs ${overdue ? "font-semibold text-neutral-900 underline decoration-dotted" : "text-neutral-500"}`}>
        {overdue ? "Overdue · " : ""}
        {formatShortDate(task.dueDate)}
      </span>
      {showAssignee && (
        <span className="hidden items-center gap-2 text-xs text-neutral-600 @2xl:flex">
          {task.assignedTo ? (
            <>
              <Avatar name={task.assignedTo.name} size="sm" />
              <span className="truncate">{task.assignedTo.name}</span>
            </>
          ) : (
            <span className="text-neutral-400">Unassigned</span>
          )}
        </span>
      )}
    </Link>
  );
}

export function TaskListHeader({ showAssignee = true }) {
  return (
    <div className="hidden grid-cols-[1fr_120px_100px_90px_140px] gap-4 border-b border-neutral-200 px-4 py-2.5 text-[11px] font-medium uppercase tracking-wider text-neutral-400 @2xl:grid">
      <span>Task</span>
      <span>Status</span>
      <span>Priority</span>
      <span>Due</span>
      {showAssignee && <span>Assignee</span>}
    </div>
  );
}
