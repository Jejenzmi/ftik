"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { trackPageView } from "../../lib/api";

export default function PageTracker() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname && !pathname.startsWith("/admin")) {
      trackPageView(pathname).catch(() => {});
    }
  }, [pathname]);
  return null;
}
