import { useState } from "react";
import api, { getErrorMessage } from "../services/api";
import { timeAgo } from "../utils/format";

// Asks the backend (which calls Gemini) for a short summary.
// The text is shown as plain text - React escapes it, so no HTML from the AI can run.
export default function AiSummary({ task, onSummary }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function generate() {
    setBusy(true);
    setError("");
    try {
      const res = await api.post(`/ai/tasks/${task._id}/summary`);
      onSummary(res.data.summary, res.data.generatedAt);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card p-5">
      <div className="flex items-center justify-between">
        <h2 className="section-title flex items-center gap-2">
          <span className="rounded bg-neutral-900 px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-white">AI</span>
          Summary
        </h2>
        <button onClick={generate} className="btn-secondary px-3 py-1.5 text-xs" disabled={busy}>
          {busy ? "Thinking…" : task.aiSummary ? "Regenerate" : "Summarise"}
        </button>
      </div>

      {busy && (
        <div className="mt-4 space-y-2">
          <div className="h-2.5 w-full animate-pulse rounded bg-neutral-200" />
          <div className="h-2.5 w-4/5 animate-pulse rounded bg-neutral-200" />
          <div className="h-2.5 w-3/5 animate-pulse rounded bg-neutral-200" />
        </div>
      )}

      {!busy && task.aiSummary && (
        <>
          <p className="mt-4 whitespace-pre-line font-serif text-xl leading-snug text-neutral-800">{task.aiSummary}</p>
          {task.aiSummaryAt && <p className="mt-3 text-xs text-neutral-400">Generated {timeAgo(task.aiSummaryAt)} by Gemini</p>}
        </>
      )}

      {!busy && !task.aiSummary && !error && (
        <p className="mt-3 text-sm text-neutral-500">Get a two-line recap of this task's description.</p>
      )}

      {error && <p className="mt-3 rounded-lg border border-neutral-900 px-3 py-2 text-sm">{error}</p>}
    </section>
  );
}
