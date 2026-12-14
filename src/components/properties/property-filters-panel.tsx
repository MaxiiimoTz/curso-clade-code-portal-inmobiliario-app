"use client";

import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";
import { cn } from "@/lib/class-names";
import { PROPERTY_TYPE_LABELS } from "@/lib/formatters/property-formatters";
import {
  MAX_FILTER_AREA,
  MAX_FILTER_PRICE,
  parsePropertyFilters,
  PROPERTY_FILTER_PARAMS,
  type PropertyFilters,
} from "@/lib/property-filters";
import { PROPERTY_TYPES } from "@/types/property";
import type { PropertyLocationOption, PropertyLocations } from "@/types/property-api";

const FIELD_CLASS_NAME =
  "h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60";

const MINIMUM_ROOM_OPTIONS = [1, 2, 3, 4, 5] as const;

type PropertyFiltersPanelProps = {
  /** Filtros actuales (de la URL). */
  filters: PropertyFilters;
  activeFilterCount: number;
  /** Opciones de comuna, ciudad y región; `undefined` mientras cargan. */
  locations: PropertyLocations | undefined;
  /** URL del catálogo sin filtros (conserva la búsqueda). */
  clearFiltersHref: string;
  onApply: (filters: PropertyFilters) => void;
};

/** Lee los filtros del formulario con las mismas reglas que la URL. */
export function readFiltersFromForm(formData: FormData): PropertyFilters {
  return parsePropertyFilters({
    get: (name: string) => {
      const value = formData.get(name);
      return typeof value === "string" ? value : null;
    },
  });
}

function FilterField({ label, htmlFor, children }: { label: string; htmlFor: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
      </label>
      {children}
    </div>
  );
}

type LocationSelectProps = {
  id: string;
  name: string;
  label: string;
  placeholder: string;
  options: PropertyLocationOption[] | undefined;
  selectedSlug: string | undefined;
};

function LocationSelect({ id, name, label, placeholder, options, selectedSlug }: LocationSelectProps) {
  // Conserva la opción seleccionada aunque las opciones aún no hayan cargado.
  const visibleOptions =
    selectedSlug && !options?.some((option) => option.slug === selectedSlug)
      ? [{ slug: selectedSlug, name: selectedSlug }, ...(options ?? [])]
      : (options ?? []);

  return (
    <FilterField label={label} htmlFor={id}>
      <select id={id} name={name} defaultValue={selectedSlug ?? ""} disabled={!options} className={FIELD_CLASS_NAME}>
        <option value="">{options ? placeholder : "Cargando…"}</option>
        {visibleOptions.map((option) => (
          <option key={option.slug} value={option.slug}>
            {option.name}
          </option>
        ))}
      </select>
    </FilterField>
  );
}

/**
 * Panel de filtros del catálogo (spec §10). En móvil se despliega con un botón;
 * en escritorio se muestra como barra lateral. Al aplicar, delega en `onApply`.
 */
export function PropertyFiltersPanel({
  filters,
  activeFilterCount,
  locations,
  clearFiltersHref,
  onApply,
}: PropertyFiltersPanelProps) {
  const [isOpenOnMobile, setIsOpenOnMobile] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onApply(readFiltersFromForm(new FormData(event.currentTarget)));
    setIsOpenOnMobile(false);
  }

  const toggleLabel = activeFilterCount > 0 ? `Filtros (${activeFilterCount})` : "Filtros";

  return (
    <section aria-labelledby="property-filters-title" className="lg:sticky lg:top-20">
      <h2 id="property-filters-title" className="sr-only">
        Filtros
      </h2>
      <button
        type="button"
        onClick={() => setIsOpenOnMobile((isOpen) => !isOpen)}
        aria-expanded={isOpenOnMobile}
        aria-controls="property-filters-form"
        className="mb-4 inline-flex h-10 items-center gap-2 rounded-md border border-border px-4 text-sm font-semibold hover:bg-primary-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:hidden"
      >
        {toggleLabel}
        <span aria-hidden="true">{isOpenOnMobile ? "▲" : "▼"}</span>
      </button>

      <form
        // Reinicia los campos cuando cambian los filtros de la URL (atrás/adelante, limpiar).
        key={JSON.stringify(filters)}
        id="property-filters-form"
        aria-label="Filtrar propiedades"
        onSubmit={handleSubmit}
        className={cn(
          "flex-col gap-4 rounded-xl border border-border bg-surface p-4 lg:flex",
          isOpenOnMobile ? "flex" : "hidden",
        )}
      >
        <FilterField label="Operación" htmlFor="filter-operation">
          <select
            id="filter-operation"
            name={PROPERTY_FILTER_PARAMS.operation}
            defaultValue={filters.operation ?? ""}
            className={FIELD_CLASS_NAME}
          >
            <option value="">Venta y arriendo</option>
            <option value="SALE">Venta</option>
            <option value="RENT">Arriendo</option>
          </select>
        </FilterField>

        <FilterField label="Tipo de propiedad" htmlFor="filter-type">
          <select
            id="filter-type"
            name={PROPERTY_FILTER_PARAMS.propertyType}
            defaultValue={filters.propertyType ?? ""}
            className={FIELD_CLASS_NAME}
          >
            <option value="">Todos los tipos</option>
            {PROPERTY_TYPES.map((propertyType) => (
              <option key={propertyType} value={propertyType}>
                {PROPERTY_TYPE_LABELS[propertyType]}
              </option>
            ))}
          </select>
        </FilterField>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-medium">Precio (USD)</legend>
          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-1">
              <label htmlFor="filter-min-price" className="text-xs text-muted-foreground">
                Mínimo
              </label>
              <input
                id="filter-min-price"
                name={PROPERTY_FILTER_PARAMS.minPrice}
                type="number"
                inputMode="numeric"
                min={0}
                max={MAX_FILTER_PRICE}
                step="any"
                placeholder="Sin mínimo"
                defaultValue={filters.minPrice ?? ""}
                className={FIELD_CLASS_NAME}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="filter-max-price" className="text-xs text-muted-foreground">
                Máximo
              </label>
              <input
                id="filter-max-price"
                name={PROPERTY_FILTER_PARAMS.maxPrice}
                type="number"
                inputMode="numeric"
                min={0}
                max={MAX_FILTER_PRICE}
                step="any"
                placeholder="Sin máximo"
                defaultValue={filters.maxPrice ?? ""}
                className={FIELD_CLASS_NAME}
              />
            </div>
          </div>
        </fieldset>

        <div className="grid grid-cols-2 gap-2">
          <FilterField label="Dormitorios" htmlFor="filter-bedrooms">
            <select
              id="filter-bedrooms"
              name={PROPERTY_FILTER_PARAMS.minBedrooms}
              defaultValue={filters.minBedrooms ?? ""}
              className={FIELD_CLASS_NAME}
            >
              <option value="">Cualquiera</option>
              {MINIMUM_ROOM_OPTIONS.map((count) => (
                <option key={count} value={count}>
                  {count} o más
                </option>
              ))}
            </select>
          </FilterField>
          <FilterField label="Baños" htmlFor="filter-bathrooms">
            <select
              id="filter-bathrooms"
              name={PROPERTY_FILTER_PARAMS.minBathrooms}
              defaultValue={filters.minBathrooms ?? ""}
              className={FIELD_CLASS_NAME}
            >
              <option value="">Cualquiera</option>
              {MINIMUM_ROOM_OPTIONS.slice(0, 4).map((count) => (
                <option key={count} value={count}>
                  {count} o más
                </option>
              ))}
            </select>
          </FilterField>
        </div>

        <FilterField label="Superficie útil mínima (m²)" htmlFor="filter-min-usable-area">
          <input
            id="filter-min-usable-area"
            name={PROPERTY_FILTER_PARAMS.minUsableArea}
            type="number"
            inputMode="numeric"
            min={0}
            max={MAX_FILTER_AREA}
            step="any"
            placeholder="Sin mínimo"
            defaultValue={filters.minUsableArea ?? ""}
            className={FIELD_CLASS_NAME}
          />
        </FilterField>

        <LocationSelect
          id="filter-region"
          name={PROPERTY_FILTER_PARAMS.regionSlug}
          label="Región"
          placeholder="Todas las regiones"
          options={locations?.regions}
          selectedSlug={filters.regionSlug}
        />
        <LocationSelect
          id="filter-city"
          name={PROPERTY_FILTER_PARAMS.citySlug}
          label="Ciudad"
          placeholder="Todas las ciudades"
          options={locations?.cities}
          selectedSlug={filters.citySlug}
        />
        <LocationSelect
          id="filter-commune"
          name={PROPERTY_FILTER_PARAMS.communeSlug}
          label="Comuna"
          placeholder="Todas las comunas"
          options={locations?.communes}
          selectedSlug={filters.communeSlug}
        />

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            className="h-10 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Aplicar filtros
          </button>
          {activeFilterCount > 0 || filters.operation ? (
            <Link
              href={clearFiltersHref}
              className="rounded-sm text-sm font-semibold text-primary hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Limpiar filtros
            </Link>
          ) : null}
        </div>
      </form>
    </section>
  );
}
