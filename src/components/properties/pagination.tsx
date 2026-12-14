import Link from "next/link";
import { cn } from "@/lib/class-names";
import { getPaginationItems } from "@/lib/pagination";

type PaginationProps = {
  currentPage: number;
  totalPages: number;
  /** URL de cada página (conserva búsqueda y filtros). */
  getPageHref: (page: number) => string;
};

const ITEM_CLASS_NAME =
  "inline-flex h-10 min-w-10 items-center justify-center rounded-md px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

function DirectionLink({ href, label, children }: { href: string | null; label: string; children: string }) {
  if (href === null) {
    return (
      <span aria-disabled="true" className={cn(ITEM_CLASS_NAME, "cursor-not-allowed text-muted-foreground opacity-50")}>
        {children}
      </span>
    );
  }
  return (
    <Link href={href} aria-label={label} className={cn(ITEM_CLASS_NAME, "text-foreground hover:bg-primary-soft")}>
      {children}
    </Link>
  );
}

/** Paginación accesible basada en enlaces: cada página tiene su propia URL. */
export function Pagination({ currentPage, totalPages, getPageHref }: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const previousHref = currentPage > 1 ? getPageHref(Math.min(currentPage - 1, totalPages)) : null;
  const nextHref = currentPage < totalPages ? getPageHref(currentPage + 1) : null;

  return (
    <nav aria-label="Paginación" className="flex justify-center">
      <ul className="flex flex-wrap items-center gap-1">
        <li>
          <DirectionLink href={previousHref} label="Página anterior">
            ‹ Anterior
          </DirectionLink>
        </li>
        {getPaginationItems(currentPage, totalPages).map((item) =>
          item.type === "ellipsis" ? (
            <li key={item.key} aria-hidden="true" className="px-2 text-muted-foreground">
              …
            </li>
          ) : (
            <li key={item.page}>
              <Link
                href={getPageHref(item.page)}
                aria-label={`Página ${item.page}`}
                aria-current={item.page === currentPage ? "page" : undefined}
                className={cn(
                  ITEM_CLASS_NAME,
                  item.page === currentPage
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-primary-soft",
                )}
              >
                {item.page}
              </Link>
            </li>
          ),
        )}
        <li>
          <DirectionLink href={nextHref} label="Página siguiente">
            Siguiente ›
          </DirectionLink>
        </li>
      </ul>
    </nav>
  );
}
