"use client";

import Link from "next/link";
import { PropertyGrid, PropertyGridSkeleton } from "@/components/properties/property-grid";
import { PropertyListEmpty, PropertyListError } from "@/components/properties/property-list-states";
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

function PropertySectionContent({
  listParams,
  emptyMessage,
}: Pick<PropertySectionProps, "listParams" | "emptyMessage">) {
  const { data, isPending, isError, error, refetch, isRefetching } = usePropertyList(listParams);

  if (isPending) {
    return <PropertyGridSkeleton itemCount={listParams.pageSize ?? 3} />;
  }

  if (isError) {
    return <PropertyListError message={error.message} onRetry={() => refetch()} isRetrying={isRefetching} />;
  }

  if (data.data.length === 0) {
    return <PropertyListEmpty message={emptyMessage} />;
  }

  return <PropertyGrid properties={data.data} />;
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
