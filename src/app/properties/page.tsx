import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogHeader, CatalogLayout, PropertyCatalog } from "@/components/properties/property-catalog";
import { PropertyGridSkeleton } from "@/components/properties/property-grid";
import { CATALOG_PAGE_SIZE } from "@/lib/property-catalog-params";

export const metadata: Metadata = {
  title: "Propiedades",
  description: "Catálogo de casas, departamentos, oficinas y terrenos en venta y arriendo en Chile.",
};

/**
 * Catálogo de propiedades (spec §8). La página es estática; el listado se
 * obtiene en el navegador desde la API REST según los parámetros de la URL.
 */
export default function PropertiesPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* useSearchParams requiere un límite de Suspense con Cache Components. */}
      <Suspense
        fallback={
          <>
            <CatalogHeader title="Propiedades" />
            <CatalogLayout filters={null}>
              <PropertyGridSkeleton itemCount={CATALOG_PAGE_SIZE} layout="withSidebar" />
            </CatalogLayout>
          </>
        }
      >
        <PropertyCatalog />
      </Suspense>
    </div>
  );
}
