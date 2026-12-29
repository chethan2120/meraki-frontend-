"use client";

import { usePathname } from "next/navigation";

/** The shop's header, footer and floating buttons: left off the admin portal, which has its own frame. */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  const path = usePathname() ?? "";
  return path === "/admin" || path.startsWith("/admin/") ? null : <>{children}</>;
}
