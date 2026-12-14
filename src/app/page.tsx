import { CallToActionSection } from "@/components/home/call-to-action-section";
import { HeroSection } from "@/components/home/hero-section";
import { PropertySection } from "@/components/home/property-section";

/** Landing page (spec §7). Los listados se obtienen desde la API REST en el navegador. */
export default function HomePage() {
  return (
    <>
      <HeroSection />
      <PropertySection
        headingId="featured-properties-title"
        title="Propiedades destacadas"
        description="Una selección de las mejores oportunidades del portal."
        listParams={{ featured: true, pageSize: 6 }}
        viewAllHref="/properties"
        viewAllLabel="Ver todas"
        emptyMessage="Pronto tendremos propiedades destacadas."
      />
      <PropertySection
        headingId="sale-properties-title"
        title="Propiedades en venta"
        description="Las publicaciones de venta más recientes."
        listParams={{ operation: "SALE", pageSize: 3 }}
        viewAllHref="/properties?operation=SALE"
        viewAllLabel="Ver todas en venta"
        emptyMessage="No hay propiedades en venta por ahora."
      />
      <PropertySection
        headingId="rent-properties-title"
        title="Propiedades en arriendo"
        description="Las publicaciones de arriendo más recientes."
        listParams={{ operation: "RENT", pageSize: 3 }}
        viewAllHref="/properties?operation=RENT"
        viewAllLabel="Ver todas en arriendo"
        emptyMessage="No hay propiedades en arriendo por ahora."
      />
      <CallToActionSection />
    </>
  );
}
