import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import Avatar from "./Avatar";

function Count({ value }) {
  if (!value) return null;
  return (
    <span className="ml-1.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-neutral-900 px-1 text-[10px] font-semibold text-white">
      {value > 99 ? "99+" : value}
    </span>
  );
}

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { unreadNotifications, unreadMessages } = useSocket();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const links = [
    { to: "/", label: "Dashboard", end: true },
    { to: "/tasks", label: "Tasks" },
    { to: "/messages", label: "Messages", count: unreadMessages },
    { to: "/notifications", label: "Notifications", count: unreadNotifications },
  ];
  if (isAdmin) links.push({ to: "/users", label: "Team" });

  const linkClass = ({ isActive }) =>
    `relative flex items-center py-5 text-sm transition ${
      isActive ? "font-medium text-neutral-900 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-neutral-900" : "text-neutral-500 hover:text-neutral-900"
    }`;

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 py-4">
          <img src="/favicon.svg" alt="" className="h-7 w-7" />
          <span className="font-serif text-2xl leading-none">PulseWorks</span>
        </Link>

        {/* Desktop links */}
        <nav className="hidden flex-1 items-center gap-7 md:flex">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={linkClass}>
              {link.label}
              <Count value={link.count} />
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex items-center gap-2 rounded-full p-1 pr-2 hover:bg-neutral-100"
              aria-label="Open menu"
            >
              <Avatar name={user.name} size="sm" />
              <span className="hidden text-sm lg:inline">{user.name.split(" ")[0]}</span>
              <span className="text-xs text-neutral-400">▾</span>
            </button>

            {menuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 z-20 mt-2 w-60 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-lg">
                  <div className="border-b border-neutral-100 px-4 py-3">
                    <p className="text-sm font-medium">{user.name}</p>
                    <p className="truncate text-xs text-neutral-500">{user.email}</p>
                  </div>
                  {/* On phones the main links live in this menu */}
                  <div className="border-b border-neutral-100 py-1 md:hidden">
                    {links.map((link) => (
                      <Link key={link.to} to={link.to} onClick={() => setMenuOpen(false)} className="flex items-center px-4 py-2 text-sm hover:bg-neutral-50">
                        {link.label}
                        <Count value={link.count} />
                      </Link>
                    ))}
                  </div>
                  <div className="py-1">
                    <Link to="/profile" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm hover:bg-neutral-50">
                      Profile
                    </Link>
                    <Link to="/settings" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm hover:bg-neutral-50">
                      Settings
                    </Link>
                    <button onClick={handleLogout} className="block w-full px-4 py-2 text-left text-sm hover:bg-neutral-50">
                      Log out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
