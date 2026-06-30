// admin/AdminLayout.jsx
import React from "react";
import { LayoutDashboard, CalendarDays, Ban, Settings, Scissors as ScissorsIcon, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const TABS = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "bookings", label: "Bookings", icon: CalendarDays },
  { key: "block", label: "Block Slot", icon: Ban },
  { key: "services", label: "Services", icon: ScissorsIcon },
  { key: "settings", label: "Settings", icon: Settings },
];

export default function AdminLayout({ active, onChange, children }) {
  const { username, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/admin/login");
  }

  return (
    <div className="min-h-screen bg-ink lg:flex">
      <aside className="border-b border-line bg-panel p-4 lg:w-64 lg:border-b-0 lg:border-r lg:p-6">
        <div className="mb-6 flex items-center justify-between lg:flex-col lg:items-start lg:gap-1">
          <div>
            <p className="font-display text-xl uppercase tracking-wide text-cream">Admin</p>
            <p className="text-xs text-clay">Signed in as {username}</p>
          </div>
        </div>

        <nav className="flex gap-2 overflow-x-auto lg:flex-col lg:gap-1 lg:overflow-visible">
          {TABS.map((t) => {
            const Icon = t.icon;
            const isActive = active === t.key;
            return (
              <button
                key={t.key}
                onClick={() => onChange(t.key)}
                className={`focus-ring flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm transition ${
                  isActive ? "bg-brass text-ink" : "text-clay hover:bg-white/5 hover:text-cream"
                }`}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
          <button
            onClick={handleLogout}
            className="focus-ring mt-2 flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm text-clay hover:bg-maroon/20 hover:text-red-300 lg:mt-6"
          >
            <LogOut className="h-4 w-4" /> Log Out
          </button>
        </nav>
      </aside>

      <main className="flex-1 p-5 lg:p-8">{children}</main>
    </div>
  );
}
