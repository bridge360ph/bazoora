import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { getPageTitle } from "@/routes/page-titles";

/** Keeps the browser tab title in sync with the current page. */
export function usePageTitle() {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = getPageTitle(pathname);
  }, [pathname]);
}
