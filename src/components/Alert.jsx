// A simple black-bordered message box for errors and info.
export default function Alert({ children, type = "error" }) {
  if (!children) return null;
  const style =
    type === "error" ? "border-neutral-900 bg-white text-neutral-900" : "border-neutral-200 bg-neutral-100 text-neutral-700";
  return (
    <div role="alert" className={`flex items-start gap-2 rounded-lg border px-3 py-2.5 text-sm ${style}`}>
      <span className="mt-px font-semibold">{type === "error" ? "!" : "i"}</span>
      <span>{children}</span>
    </div>
  );
}
