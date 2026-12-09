import { useRef, useState } from "react";
import api, { getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import Alert from "./Alert";
import { fileSize, timeAgo } from "../utils/format";

const ALLOWED = ["image/png", "image/jpeg", "image/webp", "application/pdf"];
const MAX = 5 * 1024 * 1024;

export default function Attachments({ task, onChange }) {
  const { user, isAdmin } = useAuth();
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  async function upload(file) {
    if (!file) return;
    // Check in the browser first (the backend checks again)
    if (!ALLOWED.includes(file.type)) return setError("Only PNG, JPG, WEBP or PDF files are allowed.");
    if (file.size > MAX) return setError("File is too large. Maximum size is 5 MB.");

    const formData = new FormData();
    formData.append("file", file);
    setBusy(true);
    setError("");
    try {
      const res = await api.post(`/tasks/${task._id}/attachments`, formData);
      onChange(res.data.task);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function remove(attachment) {
    if (!window.confirm(`Remove ${attachment.name}?`)) return;
    try {
      const res = await api.delete(`/tasks/${task._id}/attachments/${attachment._id}`);
      onChange(res.data.task);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <section>
      <h2 className="section-title mb-3">Attachments ({task.attachments.length}/5)</h2>

      {task.attachments.length > 0 && (
        <ul className="mb-3 divide-y divide-neutral-100 rounded-lg border border-neutral-200">
          {task.attachments.map((file) => {
            const isImage = file.mimeType && file.mimeType.startsWith("image/");
            const canRemove = isAdmin || (file.uploadedBy && file.uploadedBy._id === user._id);
            return (
              <li key={file._id} className="flex items-center gap-3 px-3 py-2.5">
                {isImage ? (
                  <img src={file.url} alt="" className="h-10 w-10 rounded border border-neutral-200 object-cover grayscale" />
                ) : (
                  <span className="flex h-10 w-10 items-center justify-center rounded border border-neutral-200 text-[10px] font-semibold">PDF</span>
                )}
                <div className="min-w-0 flex-1">
                  <a href={file.url} target="_blank" rel="noreferrer" className="block truncate text-sm font-medium hover:underline">
                    {file.name}
                  </a>
                  <p className="text-xs text-neutral-400">
                    {fileSize(file.size)} · {file.uploadedBy ? file.uploadedBy.name : "Unknown"} · {timeAgo(file.createdAt)}
                  </p>
                </div>
                {canRemove && (
                  <button onClick={() => remove(file)} className="btn-ghost px-2 py-1 text-xs" aria-label={`Remove ${file.name}`}>
                    Remove
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {task.attachments.length < 5 && (
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            upload(e.dataTransfer.files[0]);
          }}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed px-4 py-6 text-center transition ${
            dragging ? "border-neutral-900 bg-neutral-100" : "border-neutral-300 hover:border-neutral-900"
          }`}
        >
          <input ref={inputRef} type="file" accept=".png,.jpg,.jpeg,.webp,.pdf" className="hidden" onChange={(e) => upload(e.target.files[0])} disabled={busy} />
          <span className="text-sm font-medium">{busy ? "Uploading…" : "Drop a file or click to upload"}</span>
          <span className="mt-1 text-xs text-neutral-400">PNG, JPG, WEBP or PDF · max 5 MB</span>
        </label>
      )}

      <div className="mt-3">
        <Alert>{error}</Alert>
      </div>
    </section>
  );
}
