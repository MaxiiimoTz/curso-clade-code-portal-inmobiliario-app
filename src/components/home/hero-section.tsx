import { HeroSearchForm } from "@/components/home/hero-search-form";

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative overflow-hidden bg-gradient-to-br from-teal-900 via-teal-800 to-slate-900 text-white"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.12),transparent_45%),radial-gradient(circle_at_80%_70%,rgba(45,212,191,0.25),transparent_40%)]"
      />
      <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold tracking-wide text-teal-200 uppercase">Propiedades en todo Chile</p>
          <h1 id="hero-title" className="mt-3 text-4xl font-bold tracking-tight text-balance sm:text-5xl">
            Encuentra tu próximo hogar
          </h1>
          <p className="mt-4 text-lg text-teal-50/90 text-pretty">
            Casas, departamentos, oficinas y terrenos en venta y arriendo. Busca por comuna, ciudad o región.
          </p>
        </div>
        <div className="max-w-4xl">
          <HeroSearchForm />
        </div>
      </div>
    </section>
  );
}
