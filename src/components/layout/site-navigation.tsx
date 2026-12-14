"use client";

import { useEffect, useRef, useState } from "react";
import { NavigationLinks } from "@/components/layout/navigation-links";
import { PUBLIC_NAVIGATION_ITEMS } from "@/lib/navigation";

const MOBILE_MENU_ID = "mobile-navigation-menu";

type SiteNavigationProps = {
  activeHref: string | null;
};

export function SiteNavigation({ activeHref }: SiteNavigationProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const menuToggleButtonRef = useRef<HTMLButtonElement>(null);

  // Sincroniza con el teclado (sistema externo): Escape cierra el menú móvil.
  useEffect(() => {
    if (!isMobileMenuOpen) {
      return;
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
        menuToggleButtonRef.current?.focus();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isMobileMenuOpen]);

  function toggleMobileMenu() {
    setIsMobileMenuOpen((isOpen) => !isOpen);
  }

  function closeMobileMenu() {
    setIsMobileMenuOpen(false);
  }

  return (
    <nav aria-label="Navegación principal">
      <div className="hidden md:block">
        <NavigationLinks items={PUBLIC_NAVIGATION_ITEMS} activeHref={activeHref} orientation="horizontal" />
      </div>

      <button
        ref={menuToggleButtonRef}
        type="button"
        onClick={toggleMobileMenu}
        aria-expanded={isMobileMenuOpen}
        aria-controls={MOBILE_MENU_ID}
        aria-label={isMobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
        className="inline-flex h-10 w-10 items-center justify-center rounded-md text-foreground hover:bg-primary-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:hidden"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-6 w-6"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
        >
          {isMobileMenuOpen ? (
            <path d="M6 6l12 12M18 6 6 18" />
          ) : (
            <path d="M4 7h16M4 12h16M4 17h16" />
          )}
        </svg>
      </button>

      {isMobileMenuOpen && (
        <div
          id={MOBILE_MENU_ID}
          className="absolute inset-x-0 top-full border-b border-border bg-background px-4 pt-2 pb-4 shadow-lg md:hidden"
        >
          <NavigationLinks
            items={PUBLIC_NAVIGATION_ITEMS}
            activeHref={activeHref}
            orientation="vertical"
            onNavigate={closeMobileMenu}
          />
        </div>
      )}
    </nav>
  );
}
