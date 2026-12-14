-- Búsqueda textual de propiedades (spec §9).
--
-- `search_text` guarda título, descripción, comuna, ciudad y región normalizados:
-- minúsculas, sin tildes (unaccent) y con cualquier carácter que no sea letra o
-- número reemplazado por un espacio. La aplicación normaliza el término de búsqueda
-- de la misma forma (src/lib/search-text.ts) y busca por subcadenas.

-- Extensiones (creadas manualmente: Prisma no las gestiona sin la preview `postgresqlExtensions`).
CREATE EXTENSION IF NOT EXISTS "unaccent";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- AlterTable
ALTER TABLE "properties" ADD COLUMN     "search_text" TEXT NOT NULL DEFAULT '';

-- Normalización compartida por el trigger y el relleno inicial.
CREATE OR REPLACE FUNCTION "normalize_search_text"(input TEXT) RETURNS TEXT
LANGUAGE sql STABLE PARALLEL SAFE AS $$
  SELECT btrim(regexp_replace(lower(unaccent(coalesce(input, ''))), '[^a-z0-9]+', ' ', 'g'));
$$;

-- Mantiene `search_text` sincronizado en cada inserción o actualización.
CREATE OR REPLACE FUNCTION "properties_set_search_text"() RETURNS TRIGGER
LANGUAGE plpgsql AS $$
BEGIN
  NEW."search_text" := "normalize_search_text"(
    concat_ws(' ', NEW."title", NEW."description", NEW."commune", NEW."city", NEW."region")
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER "properties_set_search_text_trigger"
BEFORE INSERT OR UPDATE ON "properties"
FOR EACH ROW EXECUTE FUNCTION "properties_set_search_text"();

-- Rellena las propiedades existentes (el trigger calcula el valor).
UPDATE "properties" SET "search_text" = '';

-- CreateIndex
CREATE INDEX "properties_search_text_trgm_idx" ON "properties" USING GIN ("search_text" gin_trgm_ops);
