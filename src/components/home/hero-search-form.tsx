"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { buildPropertySearchUrl } from "@/lib/property-search-url";

const FIELD_CLASS_NAME =
  "h-12 w-full rounded-lg border border-border bg-background px-4 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

/** Buscador principal: navega al catálogo con la búsqueda representada en la URL. */
export function HeroSearchForm() {
  const router = useRouter();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    router.push(
      buildPropertySearchUrl({
        search: formData.get("search")?.toString(),
        operation: formData.get("operation")?.toString(),
      }),
    );
  }

  return (
    <form
      role="search"
      aria-label="Buscar propiedades"
      onSubmit={handleSubmit}
      className="grid gap-3 rounded-2xl bg-background/95 p-3 shadow-xl ring-1 ring-border sm:grid-cols-[1fr_auto_auto] sm:items-end sm:p-4"
    >
      <div className="flex flex-col gap-1 text-left">
        <label htmlFor="hero-search" className="text-sm font-medium text-foreground">
          ¿Dónde buscas?
        </label>
        <input
          id="hero-search"
          name="search"
          type="search"
          autoComplete="off"
          placeholder="Comuna, ciudad, región o palabra clave"
          className={FIELD_CLASS_NAME}
        />
      </div>
      <div className="flex flex-col gap-1 text-left">
        <label htmlFor="hero-operation" className="text-sm font-medium text-foreground">
          Operación
        </label>
        <select id="hero-operation" name="operation" defaultValue="" className={`${FIELD_CLASS_NAME} sm:w-52`}>
          <option value="">Comprar o arrendar</option>
          <option value="SALE">Comprar</option>
          <option value="RENT">Arrendar</option>
        </select>
      </div>
      <button
        type="submit"
        className="h-12 rounded-lg bg-primary px-6 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        Buscar
      </button>
    </form>
  );
}
