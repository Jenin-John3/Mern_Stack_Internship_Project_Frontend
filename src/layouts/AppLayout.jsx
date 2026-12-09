import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import Toasts from "../components/Toasts";

export default function AppLayout() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <Outlet />
      </main>
      <Toasts />
    </div>
  );
}
