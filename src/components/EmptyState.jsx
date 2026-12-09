export default function EmptyState({ title, text, children }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="mb-3 h-px w-10 bg-neutral-900" />
      <p className="font-serif text-2xl text-neutral-900">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-neutral-500">{text}</p>}
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}
