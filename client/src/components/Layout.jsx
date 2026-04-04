import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const navClass = ({ isActive }) =>
  `px-3 py-2 rounded-lg text-sm font-medium transition ${
    isActive ? "bg-shield-600 text-white" : "text-slate-300 hover:bg-slate-800"
  }`;

export default function Layout() {
  const { user, logout, isAdmin } = useAuth();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <Link to="/" className="font-display font-bold text-lg text-white flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-shield-600 flex items-center justify-center text-sm">
              PS
            </span>
            PayShield AI
          </Link>
          <nav className="flex flex-wrap items-center gap-1">
            <NavLink to="/dashboard" className={navClass}>
              Dashboard
            </NavLink>
            <NavLink to="/policies" className={navClass}>
              Weekly plan
            </NavLink>
            {isAdmin && (
              <NavLink to="/admin" className={navClass}>
                Admin
              </NavLink>
            )}
          </nav>
          <div className="flex items-center gap-3 text-sm text-slate-400">
            <span className="hidden sm:inline">{user?.name}</span>
            <button
              type="button"
              onClick={logout}
              className="text-shield-400 hover:text-shield-300 font-medium"
            >
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8">
        <Outlet />
      </main>
      <footer className="border-t border-slate-800 py-6 text-center text-slate-500 text-sm">
        Income-loss insurance only · Weekly pricing · Automated parametric claims
      </footer>
    </div>
  );
}
