import {
  adminNavItems,
  driverNavItems,
  ecoAideNavItems,
  residentNavItems,
} from "./navigation";

const APP_NAME = "Bazoora";

// Pages that are not in any sidebar, so the nav configs don't name them.
const extraPages: { to: string; label: string }[] = [
  { to: "/login", label: "Sign In" },
  { to: "/resident/settings", label: "Settings" },
  { to: "/driver/report", label: "Report Issue" },
  { to: "/driver/messages", label: "Messages" },
  { to: "/driver/settings", label: "Settings" },
  { to: "/eco-aide/settings", label: "Settings" },
];

const allPages = [
  ...adminNavItems,
  ...driverNavItems,
  ...ecoAideNavItems,
  ...residentNavItems,
  ...extraPages,
];

const matches = (pathname: string, to: string) =>
  pathname === to || pathname.startsWith(`${to}/`);

/**
 * Browser tab title for a path, e.g. "Schedule · Bazoora", so users with
 * several tabs open can tell them apart. The longest matching path wins, so
 * "/admin/fleet" beats "/admin". Unknown paths fall back to "Bazoora".
 */
export function getPageTitle(pathname: string): string {
  const page = allPages
    .filter((item) => matches(pathname, item.to))
    .sort((a, b) => b.to.length - a.to.length)[0];

  return page ? `${page.label} · ${APP_NAME}` : APP_NAME;
}
