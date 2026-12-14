-- DropIndex
DROP INDEX "properties_city_idx";

-- DropIndex
DROP INDEX "properties_commune_idx";

-- DropIndex
DROP INDEX "properties_region_idx";

-- AlterTable
ALTER TABLE "properties" ADD COLUMN     "city_slug" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "commune_slug" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "region_slug" TEXT NOT NULL DEFAULT '';

-- CreateIndex
CREATE INDEX "properties_commune_slug_idx" ON "properties"("commune_slug");

-- CreateIndex
CREATE INDEX "properties_city_slug_idx" ON "properties"("city_slug");

-- CreateIndex
CREATE INDEX "properties_region_slug_idx" ON "properties"("region_slug");

-- CreateIndex
CREATE INDEX "properties_bedrooms_idx" ON "properties"("bedrooms");

-- CreateIndex
CREATE INDEX "properties_usable_area_square_meters_idx" ON "properties"("usable_area_square_meters");

-- ---------------------------------------------------------------------------
-- Slugs de ubicación (spec §10): "Las Condes" → "las-condes", "Ñuñoa" → "nunoa".
-- La aplicación genera los slugs de la misma forma (src/lib/location-slug.ts).
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION "slugify_location"(input TEXT) RETURNS TEXT
LANGUAGE sql STABLE PARALLEL SAFE AS $$
  SELECT replace("normalize_search_text"(input), ' ', '-');
$$;

-- Amplía el trigger de búsqueda (migración property_search) para mantener también los slugs.
CREATE OR REPLACE FUNCTION "properties_set_search_text"() RETURNS TRIGGER
LANGUAGE plpgsql AS $$
BEGIN
  NEW."search_text" := "normalize_search_text"(
    concat_ws(' ', NEW."title", NEW."description", NEW."commune", NEW."city", NEW."region")
  );
  NEW."commune_slug" := "slugify_location"(NEW."commune");
  NEW."city_slug" := "slugify_location"(NEW."city");
  NEW."region_slug" := "slugify_location"(NEW."region");
  RETURN NEW;
END;
$$;

-- Rellena las propiedades existentes (el trigger calcula los valores).
UPDATE "properties" SET "commune_slug" = '';
