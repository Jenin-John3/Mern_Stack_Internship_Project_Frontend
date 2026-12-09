import { Outlet } from "react-router-dom";

// Split screen: a quiet black panel on the left, the form on the right.
export default function AuthLayout() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-neutral-950 p-12 text-white lg:flex">
        <div className="flex items-center gap-2">
          <img src="/favicon.svg" alt="" className="h-8 w-8 invert" />
          <span className="font-serif text-2xl">PulseWorks AI</span>
        </div>

        <div>
          <p className="font-serif text-6xl leading-[1.05]">
            Plan the work.
            <br />
            Share the load.
            <br />
            <span className="text-neutral-500">Read the recap.</span>
          </p>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-neutral-400">
            A calm workspace for teams: tasks, files, live chat and AI summaries in one place.
          </p>
        </div>

        <p className="text-xs text-neutral-600">Secure enterprise workspace · MERN</p>

        {/* simple line decoration */}
        <svg className="pointer-events-none absolute -right-24 top-1/3 h-96 w-96 text-neutral-800" viewBox="0 0 200 200" fill="none" stroke="currentColor">
          {[20, 40, 60, 80, 100].map((r) => (
            <circle key={r} cx="100" cy="100" r={r} />
          ))}
        </svg>
      </aside>

      <section className="flex items-center justify-center bg-white px-6 py-12">
        <div className="w-full max-w-sm">
          <Outlet />
        </div>
      </section>
    </div>
  );
}
