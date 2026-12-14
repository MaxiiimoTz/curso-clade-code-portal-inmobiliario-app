import { PropertyCard, PropertyCardSkeleton } from "@/components/properties/property-card";
import { cn } from "@/lib/class-names";
import type { PropertySummary } from "@/types/property-api";

/**
 * Distribución del grid según el espacio disponible:
 * - `default`: 1 columna en móvil, 2 en tablet y 3 en escritorio.
 * - `wide`: igual, con 4 columnas en pantallas muy anchas.
 * - `withSidebar`: junto a una barra lateral (filtros), hasta 3 columnas solo en pantallas anchas.
 */
export type PropertyGridLayout = "default" | "wide" | "withSidebar";

const GRID_LAYOUT_CLASS_NAMES: Record<PropertyGridLayout, string> = {
  default: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  wide: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
  withSidebar: "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3",
};

type PropertyGridProps = {
  properties: readonly PropertySummary[];
  layout?: PropertyGridLayout;
  /** Cantidad de tarjetas iniciales cuyas imágenes se cargan con prioridad. */
  priorityImageCount?: number;
};

/** Grid responsive de tarjetas de propiedades (spec §8). */
export function PropertyGrid({ properties, layout = "default", priorityImageCount = 0 }: PropertyGridProps) {
  return (
    <ul className={cn("grid gap-6", GRID_LAYOUT_CLASS_NAMES[layout])}>
      {properties.map((property, index) => (
        <li key={property.id}>
          <PropertyCard property={property} isImagePriority={index < priorityImageCount} />
        </li>
      ))}
    </ul>
  );
}

type PropertyGridSkeletonProps = {
  itemCount: number;
  layout?: PropertyGridLayout;
};

/** Estado de carga del grid: tarjetas de marcador y un aviso para lectores de pantalla. */
export function PropertyGridSkeleton({ itemCount, layout = "default" }: PropertyGridSkeletonProps) {
  return (
    <div aria-busy="true">
      <p className="sr-only" role="status">
        Cargando propiedades…
      </p>
      <div className={cn("grid gap-6", GRID_LAYOUT_CLASS_NAMES[layout])}>
        {Array.from({ length: itemCount }, (_, index) => (
          <PropertyCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}
