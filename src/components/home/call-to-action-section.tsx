import Link from "next/link";

const CALL_TO_ACTIONS = [
  {
    title: "Explora todo el catálogo",
    description: "Filtra por comuna, precio, dormitorios y más para encontrar la propiedad ideal.",
    href: "/properties",
    linkLabel: "Ver propiedades",
  },
  {
    title: "Guarda tus favoritas",
    description: "Ingresa a tu cuenta para guardar propiedades y revisar las que consultaste.",
    href: "/login",
    linkLabel: "Ingresar o crear cuenta",
  },
] as const;

export function CallToActionSection() {
  return (
    <section aria-labelledby="call-to-action-title" className="bg-surface">
      <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 id="call-to-action-title" className="sr-only">
          Siguientes pasos
        </h2>
        <ul className="grid gap-6 md:grid-cols-2">
          {CALL_TO_ACTIONS.map((callToAction) => (
            <li
              key={callToAction.href}
              className="flex flex-col items-start gap-3 rounded-2xl border border-border bg-background p-6 sm:p-8"
            >
              <h3 className="text-xl font-bold">{callToAction.title}</h3>
              <p className="text-muted-foreground">{callToAction.description}</p>
              <Link
                href={callToAction.href}
                className="mt-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {callToAction.linkLabel}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
