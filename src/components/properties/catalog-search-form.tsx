"use client";

import Link from "next/link";
import type { FormEvent } from "react";
import { MAX_SEARCH_LENGTH } from "@/lib/search-text";

type CatalogSearchFormProps = {
  /** Búsqueda actual (de la URL). */
  currentSearch: string;
  /** URL del catálogo sin búsqueda, para el enlace "Limpiar búsqueda". */
  clearSearchHref: string;
  onSearch: (search: string) => void;
};

/**
 * Buscador del catálogo. No guarda estado propio: el valor inicial viene de la URL
 * y al enviar se delega en `onSearch`, que actualiza la URL.
 */
export function CatalogSearchForm({ currentSearch, clearSearchHref, onSearch }: CatalogSearchFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    onSearch(formData.get("search")?.toString() ?? "");
  }

  return (
    <form
      role="search"
      aria-label="Buscar en el catálogo"
      onSubmit={handleSubmit}
      className="flex flex-col gap-2 sm:flex-row sm:items-end"
    >
      <div className="flex flex-1 flex-col gap-1">
        <label htmlFor="catalog-search" className="text-sm font-medium">
          Buscar por título, comuna, ciudad, región o descripción
        </label>
        <input
          // Reinicia el campo cuando cambia la búsqueda en la URL (atrás/adelante, limpiar).
          key={currentSearch}
          id="catalog-search"
          name="search"
          type="search"
          defaultValue={currentSearch}
          maxLength={MAX_SEARCH_LENGTH}
          autoComplete="off"
          placeholder="Ej.: Providencia, piscina, Viña del Mar"
          className="h-11 w-full rounded-lg border border-border bg-background px-4 text-base placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        />
      </div>
      <div className="flex items-center gap-3">
        <button
          type="submit"
          className="h-11 rounded-lg bg-primary px-5 font-semibold text-primary-foreground hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          Buscar
        </button>
        {currentSearch && (
          <Link
            href={clearSearchHref}
            className="rounded-sm text-sm font-semibold text-primary hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Limpiar búsqueda
          </Link>
        )}
      </div>
    </form>
  );
}
