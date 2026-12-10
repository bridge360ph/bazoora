"use client";

import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  LayoutGrid,
  MapPin,
  Truck,
  Calendar,
  FileText,
  Bell,
  Settings,
  LogOut,
} from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { useSignOut } from "@/features/auth/useSignOut";
import { NotificationBell } from "@/features/notifications/components/NotificationBell";
import { residentNavItems } from "../../../routes/navigation";

export default function ResidentLayout() {
  const user = useAuthStore((s) => s.user);
  const signOut = useSignOut();
  const location = useLocation();

  const userInitials = user
    ? `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase()
    : "JD";

  const userFullName = user
    ? `${user.firstName} ${user.lastName}`
    : "Juan Dela Cruz";

  // Helper to map route labels to icons
  const getIcon = (label: string) => {
    switch (label) {
      case "Dashboard":
        return LayoutGrid;
      case "Track Truck":
        return MapPin;
      case "Hauling Requests":
        return Truck;
      case "Schedule":
        return Calendar;
      case "Reports":
        return FileText;
      case "Notifications":
        return Bell;
      case "Settings":
        return Settings;
      default:
        return LayoutGrid;
    }
  };

  // Labels short enough to fit under an icon in the phone bottom bar.
  const getShortLabel = (label: string) => {
    switch (label) {
      case "Track Truck":
        return "Track";
      case "Hauling Requests":
        return "Requests";
      default:
        return label;
    }
  };

  // Get active route label for display
  const activeLabel = residentNavItems.find(item => {
    if (item.end) return location.pathname === item.to;
    return location.pathname.startsWith(item.to);
  })?.label ?? (location.pathname.startsWith("/resident/settings") ? "Settings" : "Portal");

  return (
    <div className="flex h-full w-full overflow-hidden font-sans bg-gray-100 dark:bg-slate-950 text-slate-800 dark:text-slate-200">
      {/* Sidebar (tablet and up; phones use the bottom bar instead) */}
      <aside className="hidden w-64 bg-[#0a1811] md:flex flex-col shrink-0 text-gray-300">
        {/* Brand */}
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-emerald-500 text-xl font-black">▣</span>
            <div>
              <div className="font-black text-white text-base tracking-wider leading-none">
                BAZOORA
              </div>
              <div className="text-[9px] text-gray-500 font-bold uppercase tracking-widest mt-1">
                CITIZEN PORTAL
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 space-y-1">
          {residentNavItems.map((item) => {
            const Icon = getIcon(item.label);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3.5 w-full px-6 py-3 text-sm font-semibold transition-all border-l-[3px] ${
                    isActive
                      ? "bg-white/5 text-white border-emerald-500 font-bold"
                      : "text-gray-400 hover:text-gray-200 border-transparent hover:bg-white/2"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className={`w-4 h-4 ${isActive ? "text-emerald-500" : "text-gray-400"}`} />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Profile Footer */}
        <div className="p-4 border-t border-white/5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-emerald-500 flex items-center justify-center font-black text-sm text-[#0a1811] shrink-0">
            {userInitials}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-white text-xs font-bold truncate">{userFullName}</div>
            <div className="text-[10px] text-gray-555 truncate">Resident</div>
          </div>
          <NavLink
            to="/resident/settings"
            className="text-gray-500 hover:text-white transition-colors cursor-pointer shrink-0"
            aria-label="Settings"
          >
            <Settings className="w-4 h-4" />
          </NavLink>
          <button
            onClick={() => void signOut()}
            className="text-gray-500 hover:text-white transition-colors cursor-pointer shrink-0"
            aria-label="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="relative h-16 bg-[#0a1811] border-b border-[#0a1811] px-4 md:px-8 flex items-center justify-between gap-3 shrink-0">
          <h2 className="min-w-0 truncate font-inter text-base font-bold text-white! md:absolute md:left-1/2 md:-translate-x-1/2">
            {activeLabel}
          </h2>
          <div className="ml-auto flex items-center gap-2 md:gap-4">
            <NotificationBell />
            {/* On phones the sidebar footer is hidden, so its actions live here. */}
            <NavLink
              to="/resident/settings"
              aria-label="Settings"
              className="rounded-lg p-2 text-gray-400 transition hover:bg-white/10 hover:text-white md:hidden"
            >
              <Settings className="h-4 w-4" />
            </NavLink>
            <button
              type="button"
              onClick={() => void signOut()}
              aria-label="Sign Out"
              className="rounded-lg p-2 text-gray-400 transition hover:bg-white/10 hover:text-white md:hidden"
            >
              <LogOut className="h-4 w-4" />
            </button>
            <div className="hidden w-8 h-8 rounded-full bg-gray-100 dark:bg-slate-800 md:flex items-center justify-center text-xs font-black text-gray-700 dark:text-gray-300">
              {userInitials}
            </div>
          </div>
        </header>

        {/* Content Panel */}
        <div key={location.pathname} className="report-slide-in min-h-0 flex-1">
          <Outlet />
        </div>

        {/* Bottom navigation (phones only) */}
        <nav
          aria-label="Main navigation"
          className="flex h-16 shrink-0 items-stretch justify-around border-t border-white/10 bg-[#0a1811] md:hidden"
        >
          {residentNavItems.map((item) => {
            const Icon = getIcon(item.label);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex min-w-16 flex-1 flex-col items-center justify-center gap-1 text-[10px] font-semibold transition-colors active:bg-white/5 ${
                    isActive ? "text-white" : "text-gray-400"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className={`h-5 w-5 ${isActive ? "text-emerald-500" : ""}`} />
                    <span>{getShortLabel(item.label)}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
