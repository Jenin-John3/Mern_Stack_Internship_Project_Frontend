import { useSocket } from "../context/SocketContext";

// Small pop-up messages in the corner for live notifications.
export default function Toasts() {
  const { toasts } = useSocket();
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2">
      {toasts.map((toast) => (
        <div key={toast.id} className="rounded-lg bg-neutral-900 px-4 py-3 text-sm text-white shadow-lg">
          {toast.text}
        </div>
      ))}
    </div>
  );
}
