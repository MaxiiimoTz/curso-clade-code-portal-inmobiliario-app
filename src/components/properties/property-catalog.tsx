"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { CatalogSearchForm } from "@/components/properties/catalog-search-form";
import { Pagination } from "@/components/properties/pagination";
import { PropertyFiltersPanel } from "@/components/properties/property-filters-panel";
import { PropertyGrid, PropertyGridSkeleton } from "@/components/properties/property-grid";
import { PropertyListEmpty, PropertyListError } from "@/components/properties/property-list-states";
import { usePropertyList } from "@/hooks/use-property-list";
import { usePropertyLocations } from "@/hooks/use-property-locations";
import { cn } from "@/lib/class-names";
import {
  buildCatalogFiltersHref,
  buildCatalogPageHref,
  buildCatalogSearchHref,
  CATALOG_PAGE_SIZE,
  getCatalogTitle,
  parseCatalogParams,
} from "@/lib/property-catalog-params";
import { countActiveFilters } from "@/lib/property-filters";
import type { PaginationMetadata } from "@/types/property-api";

const LINK_CLASS_NAME =
  "rounded-sm font-semibold text-primary hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export const UPDATING_RESULTS_MESSAGE = "Actualizando resultados…";

function pluralizeProperties(count: number): string {
  return `${count} ${count === 1 ? "propiedad" : "propiedades"}`;
}

/** "Mostrando 13–24 de 24 propiedades para “providencia”." */
export function formatResultsSummary({ page, pageSize, totalItems }: PaginationMetadata, search?: string): string {
  const searchSuffix = search ? ` para “${search}”` : "";
  if (totalItems === 0) {
    return search ? `No encontramos propiedades${searchSuffix}.` : "No hay propiedades publicadas.";
  }
  const firstItem = (page - 1) * pageSize + 1;
  if (firstItem > totalItems) {
    return `${pluralizeProperties(totalItems)} en total${searchSuffix}.`;
  }
  const lastItem = Math.min(page * pageSize, totalItems);
  return `Mostrando ${firstItem}–${lastItem} de ${pluralizeProperties(totalItems)}${searchSuffix}.`;
}

type CatalogHeaderProps = {
  title: string;
  summary?: string;
  /** Contenido bajo el título, por ejemplo el buscador. */
  children?: ReactNode;
};

/** Encabezado del catálogo; también se usa como estado inicial mientras se lee la URL. */
export function CatalogHeader({ title, summary, children }: CatalogHeaderProps) {
  return (
    <header className="mb-8 flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        <p aria-live="polite" className="min-h-6 text-muted-foreground">
          {summary}
        </p>
      </div>
      {children}
    </header>
  );
}

/** Distribución del catálogo: filtros a la izquierda en escritorio y resultados a la derecha. */
export function CatalogLayout({ filters, children }: { filters: ReactNode; children: ReactNode }) {
  return (
    <div className="lg:grid lg:grid-cols-[17rem_1fr] lg:items-start lg:gap-8">
      <aside>{filters}</aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/**
 * Catálogo público (spec §8, §9 y §10): lee búsqueda, filtros y página de la URL y
 * obtiene las propiedades publicadas desde GET /api/properties.
 */
export function PropertyCatalog() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { page, search, filters } = parseCatalogParams(searchParams);
  const title = getCatalogTitle(filters.operation);
  const activeFilterCount = countActiveFilters(filters);
  const clearSearchHref = buildCatalogSearchHref(searchParams, "");
  const clearFiltersHref = buildCatalogFiltersHref(searchParams, {});

  const propertyList = usePropertyList(
    { ...filters, ...(search && { search }), page, pageSize: CATALOG_PAGE_SIZE },
    { keepPreviousResults: true },
  );
  const { data: locations } = usePropertyLocations();

  const isShowingStaleResults = propertyList.isPlaceholderData;
  const summary =
    propertyList.data === undefined
      ? undefined
      : isShowingStaleResults
        ? UPDATING_RESULTS_MESSAGE
        : formatResultsSummary(propertyList.data.pagination, search);

  return (
    <>
      <CatalogHeader title={title} summary={summary}>
        <CatalogSearchForm
          currentSearch={search ?? ""}
          clearSearchHref={clearSearchHref}
          onSearch={(nextSearch) => router.push(buildCatalogSearchHref(searchParams, nextSearch))}
        />
      </CatalogHeader>
      <CatalogLayout
        filters={
          <PropertyFiltersPanel
            filters={filters}
            activeFilterCount={activeFilterCount}
            locations={locations}
            clearFiltersHref={clearFiltersHref}
            onApply={(nextFilters) => router.push(buildCatalogFiltersHref(searchParams, nextFilters))}
          />
        }
      >
        <CatalogResults
          propertyList={propertyList}
          page={page}
          getPageHref={(targetPage) => buildCatalogPageHref(searchParams, targetPage)}
          emptyState={
            <CatalogEmptyState
              search={search}
              hasFilters={activeFilterCount > 0}
              clearSearchHref={clearSearchHref}
              clearFiltersHref={clearFiltersHref}
            />
          }
        />
      </CatalogLayout>
    </>
  );
}

type CatalogResultsProps = {
  propertyList: ReturnType<typeof usePropertyList>;
  page: number;
  getPageHref: (page: number) => string;
  emptyState: ReactNode;
};

function CatalogResults({ propertyList, page, getPageHref, emptyState }: CatalogResultsProps) {
  const { data, isPending, isError, error, refetch, isRefetching, isPlaceholderData } = propertyList;

  if (isPending) {
    return <PropertyGridSkeleton itemCount={CATALOG_PAGE_SIZE} layout="withSidebar" />;
  }
  if (isError) {
    return <PropertyListError message={error.message} onRetry={() => refetch()} isRetrying={isRefetching} />;
  }

  const { data: properties, pagination } = data;

  // Mientras llegan los nuevos resultados se muestran los anteriores (placeholder):
  // el estado vacío no debe describir datos que ya no corresponden a la URL.
  if (isPlaceholderData && properties.length === 0) {
    return <PropertyGridSkeleton itemCount={CATALOG_PAGE_SIZE} layout="withSidebar" />;
  }

  return (
    <>
      {properties.length > 0 ? (
        <div
          aria-busy={isPlaceholderData}
          className={cn("transition-opacity", isPlaceholderData && "pointer-events-none opacity-60")}
        >
          <PropertyGrid properties={properties} layout="withSidebar" priorityImageCount={2} />
        </div>
      ) : pagination.totalItems > 0 ? (
        <PropertyListEmpty message="Esta página no tiene resultados.">
          <Link href={getPageHref(1)} className={LINK_CLASS_NAME}>
            Ir a la primera página
          </Link>
        </PropertyListEmpty>
      ) : (
        emptyState
      )}
      <div className="mt-10">
        <Pagination currentPage={page} totalPages={pagination.totalPages} getPageHref={getPageHref} />
      </div>
    </>
  );
}

type CatalogEmptyStateProps = {
  search?: string;
  hasFilters: boolean;
  clearSearchHref: string;
  clearFiltersHref: string;
};

function CatalogEmptyState({ search, hasFilters, clearSearchHref, clearFiltersHref }: CatalogEmptyStateProps) {
  if (!search && !hasFilters) {
    return <PropertyListEmpty message="Aún no hay propiedades publicadas en esta categoría. Vuelve pronto." />;
  }

  const message = search
    ? `No encontramos propiedades que coincidan con “${search}”${hasFilters ? " y los filtros seleccionados" : ""}. Prueba con otra comuna, ciudad o palabra clave.`
    : "No hay propiedades que cumplan todos los filtros seleccionados. Prueba ampliando el rango de precio o quitando algún filtro.";

  return (
    <PropertyListEmpty message={message}>
      <div className="flex flex-wrap gap-4">
        {search && (
          <Link href={clearSearchHref} className={LINK_CLASS_NAME}>
            Ver todas las propiedades
          </Link>
        )}
        {hasFilters && (
          <Link href={clearFiltersHref} className={LINK_CLASS_NAME}>
            Quitar filtros
          </Link>
        )}
      </div>
    </PropertyListEmpty>
  );
}
