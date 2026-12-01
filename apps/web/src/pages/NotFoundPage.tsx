import { Link, useLocation } from "react-router-dom";
import { useAuthStore } from "@/stores/auth-store";
import { roleHome } from "@/features/auth/roles";

/**
 * Shown for any link that matches no page, so a mistyped or outdated link
 * says what went wrong instead of silently landing somewhere else.
 */
export function NotFoundPage() {
  const user = useAuthStore((s) => s.user);
  const { pathname } = useLocation();

  const home = user ? roleHome(user.role) : "/login";
  const homeLabel = user ? "Go to your dashboard" : "Go to sign in";

  return (
    <div className="flex h-full min-h-full items-center justify-center bg-gray-50 px-4 py-10 dark:bg-slate-950">
      <div className="w-full max-w-[420px] rounded-xl border border-gray-200 bg-white px-6 py-8 text-center shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:px-8">
        <p className="text-5xl font-black text-brand">404</p>
        <h1 className="mt-2 text-xl font-black tracking-wide text-gray-900 dark:text-white">
          Page not found
        </h1>
        <p className="mt-2 text-[13px] text-gray-500 dark:text-gray-400">
          There is no page at{" "}
          <code className="break-all rounded bg-gray-100 px-1.5 py-0.5 text-gray-700 dark:bg-gray-800 dark:text-gray-200">
            {pathname}
          </code>
          . The link may be mistyped or out of date.
        </p>
        <Link
          to={home}
          replace
          className="mt-6 inline-flex items-center justify-center rounded-md bg-brand px-5 py-2.5 text-sm font-medium text-white transition active:brightness-95 motion-safe:active:scale-[0.97]"
        >
          {homeLabel}
        </Link>
      </div>
    </div>
  );
}
