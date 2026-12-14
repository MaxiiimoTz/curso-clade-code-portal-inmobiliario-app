import Image from "next/image";
import Link from "next/link";
import type { ComponentType, SVGProps } from "react";
import { AreaIcon, BathIcon, BedIcon, HouseIcon, LocationIcon } from "@/components/ui/icons";
import { cn } from "@/lib/class-names";
import {
  formatBathrooms,
  formatBedrooms,
  formatPropertyPrice,
  formatShortLocation,
  formatSquareMeters,
  PROPERTY_OPERATION_LABELS,
  PROPERTY_TYPE_LABELS,
} from "@/lib/formatters/property-formatters";
import type { PropertySummary } from "@/types/property-api";

type PropertyCardProps = {
  property: PropertySummary;
  /** Prioriza la carga de la imagen (usar en las primeras tarjetas visibles). */
  isImagePriority?: boolean;
};

type PropertyHighlight = {
  key: string;
  label: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
};

/** Datos destacados de la tarjeta; omite los que no corresponden al tipo de propiedad. */
export function getPropertyHighlights(property: PropertySummary): PropertyHighlight[] {
  const highlights: PropertyHighlight[] = [];
  if (property.bedrooms !== null) {
    highlights.push({ key: "bedrooms", label: formatBedrooms(property.bedrooms), Icon: BedIcon });
  }
  if (property.bathrooms !== null) {
    highlights.push({ key: "bathrooms", label: formatBathrooms(property.bathrooms), Icon: BathIcon });
  }
  if (property.usableAreaSquareMeters !== null) {
    highlights.push({
      key: "usableArea",
      label: `${formatSquareMeters(property.usableAreaSquareMeters)} útiles`,
      Icon: AreaIcon,
    });
  }
  return highlights;
}

/** Tarjeta reutilizable de propiedad (spec §8). Toda la tarjeta enlaza al detalle. */
export function PropertyCard({ property, isImagePriority = false }: PropertyCardProps) {
  const highlights = getPropertyHighlights(property);
  const propertyTypeLabel = PROPERTY_TYPE_LABELS[property.propertyType];

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-border bg-background shadow-sm transition-shadow focus-within:shadow-md hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden bg-surface">
        {property.mainImage ? (
          <Image
            src={property.mainImage.url}
            alt={`${propertyTypeLabel}: ${property.title}`}
            fill
            priority={isImagePriority}
            sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary-soft to-surface text-primary">
            <HouseIcon className="h-12 w-12 opacity-60" />
          </div>
        )}
        <span
          className={cn(
            "absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-semibold shadow-sm",
            property.operation === "SALE" ? "bg-primary text-primary-foreground" : "bg-amber-400 text-amber-950",
          )}
        >
          {PROPERTY_OPERATION_LABELS[property.operation]}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{propertyTypeLabel}</p>
        <p className="text-xl font-bold text-foreground">
          {formatPropertyPrice(property.price, property.currency, property.operation)}
        </p>
        <h3 className="line-clamp-2 text-base font-semibold text-foreground">
          <Link
            href={`/properties/${property.id}`}
            className="rounded-sm after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {property.title}
          </Link>
        </h3>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <LocationIcon className="h-4 w-4 shrink-0" />
          {formatShortLocation(property.commune, property.city)}
        </p>

        {highlights.length > 0 && (
          <ul
            aria-label="Características principales"
            className="mt-auto flex flex-wrap gap-x-4 gap-y-1 border-t border-border pt-3 text-sm text-foreground"
          >
            {highlights.map(({ key, label, Icon }) => (
              <li key={key} className="flex items-center gap-1.5">
                <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                {label}
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}

/** Marcador de carga con la misma forma que la tarjeta. */
export function PropertyCardSkeleton() {
  return (
    <div aria-hidden="true" className="flex h-full animate-pulse flex-col overflow-hidden rounded-xl border border-border">
      <div className="aspect-[4/3] bg-surface" />
      <div className="flex flex-col gap-3 p-4">
        <div className="h-3 w-1/4 rounded bg-surface" />
        <div className="h-6 w-2/5 rounded bg-surface" />
        <div className="h-4 w-4/5 rounded bg-surface" />
        <div className="h-4 w-1/2 rounded bg-surface" />
        <div className="mt-1 h-4 w-3/4 rounded bg-surface" />
      </div>
    </div>
  );
}
