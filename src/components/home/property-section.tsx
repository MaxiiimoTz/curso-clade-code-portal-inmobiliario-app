"use client";

import Link from "next/link";
import { PropertyCard, PropertyCardSkeleton } from "@/components/properties/property-card";
import { usePropertyList } from "@/hooks/use-property-list";
import type { PropertyListParams } from "@/lib/api/properties-api-client";

type PropertySectionProps = {
  headingId: string;
  title: string;
  description: string;
  listParams: PropertyListParams;
  viewAllHref: string;
  viewAllLabel: string;
  emptyMessage: string;
};

const GRID_CLASS_NAME = "grid gap-6 sm:grid-cols-2 lg:grid-cols-3";

function PropertySectionContent({
  listParams,
  emptyMessage,
}: Pick<PropertySectionProps, "listParams" | "emptyMessage">) {
  const { data, isPending, isError, error, refetch, isRefetching } = usePropertyList(listParams);

  if (isPending) {
    return (
      <div aria-busy="true">
        <p className="sr-only" role="status">
          Cargando propiedades…
        </p>
        <div className={GRID_CLASS_NAME}>
          {Array.from({ length: listParams.pageSize ?? 3 }, (_, index) => (
            <PropertyCardSkeleton key={index} />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div role="alert" className="flex flex-col items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-6 text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-100">
        <p>No pudimos cargar las propiedades. {error.message}</p>
        <button
          type="button"
          onClick={() => refetch()}
          disabled={isRefetching}
          className="rounded-md bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:opacity-60"
        >
          {isRefetching ? "Reintentando…" : "Reintentar"}
        </button>
      </div>
    );
  }

  if (data.data.length === 0) {
    return (
      <p role="status" className="rounded-xl border border-dashed border-border p-6 text-muted-foreground">
        {emptyMessage}
      </p>
    );
  }

  return (
    <ul className={GRID_CLASS_NAME}>
      {data.data.map((property) => (
        <li key={property.id}>
          <PropertyCard property={property} />
        </li>
      ))}
    </ul>
  );
}

/** Sección de la landing con un listado de propiedades obtenido desde la API REST. */
export function PropertySection({
  headingId,
  title,
  description,
  listParams,
  viewAllHref,
  viewAllLabel,
  emptyMessage,
}: PropertySectionProps) {
  return (
    <section aria-labelledby={headingId} className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id={headingId} className="text-2xl font-bold tracking-tight sm:text-3xl">
            {title}
          </h2>
          <p className="mt-1 text-muted-foreground">{description}</p>
        </div>
        <Link
          href={viewAllHref}
          className="shrink-0 rounded-sm text-sm font-semibold text-primary hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {viewAllLabel} <span aria-hidden="true">→</span>
        </Link>
      </div>
      <PropertySectionContent listParams={listParams} emptyMessage={emptyMessage} />
    </section>
  );
}
