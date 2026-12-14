import { Suspense } from "react";
import { ActiveSiteNavigation } from "@/components/layout/active-site-navigation";
import { BrandLogo } from "@/components/layout/brand-logo";
import { SiteNavigation } from "@/components/layout/site-navigation";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandLogo />
        {/* Mientras se resuelve la URL se muestra la navegación sin enlace activo. */}
        <Suspense fallback={<SiteNavigation activeHref={null} />}>
          <ActiveSiteNavigation />
        </Suspense>
      </div>
    </header>
  );
}
