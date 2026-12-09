export default function Loading({ full = false, text = "Loading" }) {
  return (
    <div className={`flex items-center justify-center gap-3 text-sm text-neutral-500 ${full ? "min-h-screen" : "py-16"}`}>
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-900" />
      {text}
    </div>
  );
}
