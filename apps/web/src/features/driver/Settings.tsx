import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useSignOut } from "@/features/auth/useSignOut";

import { Icon } from "./shared/icons";
import { icons } from "./shared/iconData";
import { DriverPasswordForm } from "./components/DriverPasswordForm";
import { Sidebar } from "./shared/Sidebar";
import { Header } from "./shared/Header";
import { BottomNav } from "./shared/BottomNav";
import { Fab } from "./shared/Fab";
import { DriverProfileForm } from "./components/DriverProfileForm";
import { useIsMobile } from "./shared/useIsMobile";
import { layout, mainWrap } from "./shared/layoutStyles";

type Tab = "account" | "notifications" | "system";

const tabs: { key: Tab; label: string; icon: string }[] = [
  { key: "account", label: "Account", icon: "profile" },
  { key: "notifications", label: "Notifications", icon: "bell" },
  { key: "system", label: "System", icon: "settings" },
];

/* ---------------- COMPONENT ---------------- */
export function Settings() {
  const navigate = useNavigate();

  const activeKey = "settings";
  const activeMobileKey = "settings";

  const isMobile = useIsMobile();
  const [navOpen, setNavOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("account");
  const signOut = useSignOut();
  const [isSigningOut, setIsSigningOut] = useState(false);

  // Drivers often share a phone, so they need a real way to sign out.
  // useSignOut revokes the session on the server and clears local data;
  // once the session is gone the app sends the driver to the login page.
  const handleLogOut = () => {
    setIsSigningOut(true);
    void signOut();
  };

  const goTo = (key: string) => {
    setNavOpen(false);

    switch (key) {
      case "dashboard":
        void navigate("/driver");
        break;
      case "route":
        void navigate("/driver/route");
        break;
      case "collections":
        void navigate("/driver/collections");
        break;
      case "report":
        void navigate("/driver/report");
        break;
      case "messages":
        void navigate("/driver/messages");
        break;
      case "settings":
        void navigate("/driver/settings");
        break;
      default:
        break;
    }
  };

  return (
    <div className={layout}>
      <Sidebar
        activeKey={activeKey}
        isMobile={isMobile}
        navOpen={navOpen}
        onNavigate={goTo}
        onClose={() => setNavOpen(false)}
      />

      <div className={mainWrap}>
        <Header
          isMobile={isMobile}
          title="Settings"
          onToggleNav={() => setNavOpen((v) => !v)}
          onAvatarClick={() => goTo("settings")}
        />

        <main className={isMobile ? "p-3.5 pb-24" : "p-[18px]"}>
          <div className="max-w-2xl mx-auto flex flex-col gap-4">
            {isMobile && <div className="text-xl font-bold">Settings</div>}

            {/* TABS */}
            <div className="flex bg-gray-100 rounded-xl p-1 w-fit">
              {tabs.map((t) => (
                <button
                  key={t.key}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-bold ${
                    tab === t.key ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
                  }`}
                  onClick={() => setTab(t.key)}
                >
                  <Icon icon={icons[t.icon]} size={14} />
                  {t.label}
                </button>
              ))}
            </div>

            {tab === "account" && (
              <>
                {/* PROFILE INFORMATION */}
                <div className="bg-white rounded-2xl border border-gray-200 p-5 flex flex-col gap-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center text-slate-700">
                      <Icon icon={icons.profile} size={16} />
                    </div>
                    <div>
                      <div className="text-base font-bold text-slate-900">Profile Information</div>
                      <div className="text-xs opacity-55">Update your account details</div>
                    </div>
                  </div>

                  <DriverProfileForm isMobile={isMobile} />
                </div>

                {/* SECURITY */}
                <div className="bg-white rounded-2xl border border-gray-200 p-5 flex flex-col gap-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center text-slate-700">
                      <Icon icon={icons.shield} size={16} />
                    </div>
                    <div>
                      <div className="text-base font-bold text-slate-900">Security</div>
                      <div className="text-xs opacity-55">Manage your password and security settings</div>
                    </div>
                  </div>

                  <DriverPasswordForm />
                </div>

                {/* LOG OUT / DELETE ACCOUNT */}
                <div className={isMobile ? "flex flex-col gap-3" : "grid grid-cols-2 gap-3"}>
                  <button
                    type="button"
                    onClick={handleLogOut}
                    disabled={isSigningOut}
                    aria-busy={isSigningOut || undefined}
                    className="bg-white border border-gray-200 text-slate-700 rounded-xl py-3 font-bold text-sm cursor-pointer flex items-center justify-center gap-2 disabled:cursor-wait disabled:opacity-60"
                  >
                    <Icon icon={icons.logout} size={15} />
                    {isSigningOut ? "Logging out…" : "Log Out"}
                  </button>
                  <button className="bg-red-50 border border-red-200 text-red-600 rounded-xl py-3 font-bold text-sm cursor-pointer flex items-center justify-center gap-2">
                    <Icon icon={icons.trash} size={15} />
                    Delete Account
                  </button>
                </div>
              </>
            )}

            {tab === "notifications" && (
              <div className="bg-white rounded-2xl border border-gray-200 p-5 text-sm opacity-60">
                Notification preferences go here.
              </div>
            )}

            {tab === "system" && (
              <div className="bg-white rounded-2xl border border-gray-200 p-5 text-sm opacity-60">
                System settings go here.
              </div>
            )}
          </div>
        </main>
      </div>

      {isMobile && <BottomNav activeKey={activeMobileKey} onNavigate={goTo} />}
      {isMobile && <Fab onNavigate={goTo} />}
    </div>
  );
}

export default Settings;