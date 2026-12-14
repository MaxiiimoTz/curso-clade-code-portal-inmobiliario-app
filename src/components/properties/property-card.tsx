import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/class-names";
import {
  formatPropertyPrice,
  formatShortLocation,
  PROPERTY_OPERATION_LABELS,
} from "@/lib/formatters/property-formatters";
import type { PropertySummary } from "@/types/property-api";

type PropertyCardProps = {
  property: PropertySummary;
};

function PropertyImagePlaceholder() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary-soft to-surface text-primary">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-12 w-12 opacity-60"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5 9.5V21h14V9.5" />
        <path d="M10 21v-6h4v6" />
      </svg>
    </div>
  );
}

/** Tarjeta de propiedad del catálogo. */
export function PropertyCard({ property }: PropertyCardProps) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-border bg-background shadow-sm transition-shadow hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden bg-surface">
        {property.mainImage ? (
          <Image
            src={property.mainImage.url}
            alt={property.title}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <PropertyImagePlaceholder />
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
        <p className="mt-auto text-sm text-muted-foreground">{formatShortLocation(property.commune, property.city)}</p>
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
        <div className="h-6 w-2/5 rounded bg-surface" />
        <div className="h-4 w-4/5 rounded bg-surface" />
        <div className="h-4 w-1/2 rounded bg-surface" />
      </div>
    </div>
  );
}
