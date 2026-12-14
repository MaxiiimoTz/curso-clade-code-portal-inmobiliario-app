"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { SiteNavigation } from "@/components/layout/site-navigation";
import { getActiveNavigationHref, PUBLIC_NAVIGATION_ITEMS } from "@/lib/navigation";

/**
 * Lee la URL actual y marca el enlace activo. Usa `useSearchParams`, por lo que
 * debe renderizarse dentro de un `<Suspense>` (requisito de Cache Components).
 */
export function ActiveSiteNavigation() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeHref = getActiveNavigationHref(PUBLIC_NAVIGATION_ITEMS, pathname, searchParams.get("operation"));

  return <SiteNavigation activeHref={activeHref} />;
}
