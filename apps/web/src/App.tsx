import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { getSocket } from "./lib/socket";
import { useAuthStore, type UserRole } from "@/stores/auth-store";
import { LoginPage } from "@/features/auth/components/LoginPage";
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import { useSessionBootstrap } from "@/features/auth/useSessionBootstrap";
import { roleHome } from "@/features/auth/roles";
import { useSignOut } from "@/features/auth/useSignOut";
import { usePageTitle } from "@/hooks/use-page-title";

// Layout Imports
import { AdminLayout } from "./layouts/AdminLayout";

// driver imports
import { DriverLayout } from "./layouts/DriverLayout";
import ResidentLayout from "./features/residents/components/ResidentLayout";
import EcoAideLayout from "./features/eco-aide/components/EcoAideLayout";

// Page Imports
import { AdminDashboard } from "./pages/AdminDashboard";
import { NotFoundPage } from "./pages/NotFoundPage";
import { EcoAideManagementPage } from "./features/eco-aides/components/EcoAideManagementPage";
import { AdminAnalyticsPage } from "./features/analytics/AdminAnalyticsPage";
import { AdminFleetManagementPage } from "./features/fleet-management/AdminFleetManagementPage";
import { AdminRouteManagementPage } from "./features/route-management/AdminRouteManagementPage";
import { AdminHaulingRequestManagementPage } from "./features/hauling-requests/AdminHaulingRequestManagementPage";
import { AdminIncidentReportsPage } from "./features/incident-reports/AdminIncidentReportsPage";
import { SettingsPage } from "./features/settings/components/SettingsPage";
import { NotificationsPage } from "./features/notifications/components/NotificationsPage";
import { NotificationListener } from "./features/notifications/components/NotificationListener";

// Driver Pages
import DriverDashboard from "./features/driver/DriverDashboard";
import DriverRoute from "./features/driver/components/DriverRoute";
import { Collections } from "./features/driver/Collections";
import { ReportIssue } from "./features/driver/ReportIssue";
import { Messages } from "./features/driver/Messages";
import { Settings } from "./features/driver/Settings";

// Resident Pages
import { ResidentDashboard } from "./features/residents/components/ResidentDashboard";
import TrackTruckPage from "./features/residents/components/TrackTruckPage";
import ResidentSchedule from "./features/residents/components/ResidentSchedule";
import ResidentHaulingRequests from "./features/residents/components/ResidentHaulingRequests";

// Eco-Aide Pages
import EcoAideRoute from "./features/eco-aide/components/EcoAideRoute";
import CollectionsLogPage from "@/features/eco-aide/components/CollectionsLogPage";

function AppContent() {
  const user = useAuthStore((s) => s.user);
  const signOut = useSignOut();
  const setSession = useAuthStore((s) => s.setSession);
  const navigate = useNavigate();
  const bootstrapped = useSessionBootstrap();
  usePageTitle();

  useEffect(() => {
    const s = getSocket(() => useAuthStore.getState().accessToken);
    if (user) {
      s.connect();
    } else {
      s.disconnect();
    }

    return () => {
      s.disconnect();
    };
  }, [user]);

  const handleRoleChange = (role: string) => {
    if (!user) return;
    setSession(
      {
        ...user,
        role: (role === "admin" ? "super_admin" : role) as UserRole,
        email: `${role}@bazoora.com`,
        firstName: role === "resident" ? "Jane" : role === "driver" ? "John" : role === "eco_aide" ? "Eco" : "Admin",
        lastName: role === "resident" ? "Smith" : role === "driver" ? "Doe" : role === "eco_aide" ? "Aide" : "User",
        id: `usr-mock-${role}-1`,
      },
      `mock-token-${role}`
    );

    if (role === "admin") {
      void navigate("/admin");
    } else if (role === "driver") {
      void navigate("/driver");
    } else if (role === "eco_aide") {
      void navigate("/eco-aide");
    } else if (role === "resident") {
      void navigate("/resident");
    }
  };

  const getActiveRoleKey = (): string => {
    const role = user?.role;
    if (role === "super_admin" || role === "government_agency" || role === "lgu") {
      return "admin";
    }
    return role ?? "resident";
  };

  if (!bootstrapped) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50 dark:bg-slate-950">
        <div
          role="status"
          aria-label="Loading"
          className="h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-brand"
        />
      </div>
    );
  }

  return (
    <>
      <NotificationListener />
      <div className="flex h-screen flex-col overflow-hidden bg-gray-50 dark:bg-slate-950">
      {/* Role Simulator banner - development builds only, never shipped to production */}
      {import.meta.env.DEV && (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-gray-200 bg-white/85 px-3 py-2 sm:px-6 sm:py-3 shadow-sm backdrop-blur-md dark:border-gray-800 dark:bg-slate-900/85 shrink-0 z-50">
          <div className="flex items-center gap-2">
            <span className="text-lg font-black tracking-wider text-brand dark:text-brand-accent">
               BAZOORA
            </span>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-black text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400">
              DEMO ENVIRONMENT
            </span>
          </div>

          <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-start">
            <span className="hidden text-xs font-bold sm:inline text-gray-500 dark:text-gray-400">
              Role Simulator:
            </span>
            <div className="flex rounded-lg bg-gray-150 p-0.5 dark:bg-slate-800">
              {(["resident", "driver", "eco_aide", "admin"] as const).map((r) => {
                const activeKey = getActiveRoleKey();
                return (
                  <button
                    key={r}
                    onClick={() => handleRoleChange(r)}
                    className={`rounded-md px-2 py-1 text-[11px] sm:px-3 sm:text-xs font-bold transition-all active:scale-95 cursor-pointer ${
                      activeKey === r
                        ? "bg-brand text-white shadow-md"
                        : "text-gray-600 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-slate-700"
                    }`}
                  >
                    {r.replace("_", "-").toUpperCase()}
                  </button>
                );
              })}
            </div>
            <button
              onClick={() => void signOut()}
              className="rounded-md sm:ml-3 border border-gray-300 bg-white hover:bg-gray-100 dark:border-slate-700 dark:bg-slate-800 px-3 py-1 text-xs font-black text-red-500 transition-all active:scale-95 cursor-pointer"
            >
              RESET
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-hidden relative">
        <Routes>
          {/* Public */}
          <Route path="/login" element={<LoginPage />} />

          {/* Base Redirect */}
          <Route
            path="/"
            element={<Navigate to={user ? roleHome(user.role) : "/login"} replace />}
          />

          {/* ADMIN */}
          <Route
            element={
              <ProtectedRoute
                allow={["super_admin", "government_agency", "lgu", "hauling_org", "business_org"]}
              />
            }
          >
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="eco-aides" element={<EcoAideManagementPage />} />
              <Route path="fleet" element={<AdminFleetManagementPage />} />
              <Route path="routes" element={<AdminRouteManagementPage />} />
              <Route path="hauling" element={<AdminHaulingRequestManagementPage />} />
              <Route path="incidents" element={<AdminIncidentReportsPage />} />
              <Route path="analytics" element={<AdminAnalyticsPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
          </Route>

          {/* DRIVER */}
          <Route element={<ProtectedRoute allow={["driver"]} />}>
            <Route path="/driver" element={<DriverLayout />}>
              <Route index element={<DriverDashboard />} />
              <Route path="route" element={<DriverRoute />} />
              <Route path="collections" element={<Collections />} />
              <Route path="report" element={<ReportIssue />} />
              <Route path="messages" element={<Messages />} />
              <Route path="settings" element={<Settings />} />
            </Route>
          </Route>

          {/* RESIDENT */}
          <Route element={<ProtectedRoute allow={["resident", "business", "citizen"]} />}>
            <Route path="/resident" element={<ResidentLayout />}>
              <Route index element={<Navigate to="/resident/dashboard" replace />} />
              <Route path="track" element={<TrackTruckPage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="dashboard" element={<ResidentDashboard />} />
              <Route path="schedule" element={<ResidentSchedule />} />
              <Route path="hauling-requests" element={<ResidentHaulingRequests />} />
            </Route>
          </Route>

          {/* ECO-AIDE */}
          <Route element={<ProtectedRoute allow={["eco_aide"]} />}>
            <Route path="/eco-aide" element={<EcoAideLayout />}>
              <Route index element={<Navigate to="/eco-aide/route" replace />} />
              <Route path="route" element={<EcoAideRoute />} />
              <Route path="collections" element={<CollectionsLogPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
          </Route>

          {/* Unknown links: say so instead of silently redirecting */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>
      </div>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
