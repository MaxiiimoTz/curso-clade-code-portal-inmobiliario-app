import { isPropertyOperation, type PropertyOperation } from "@/types/property";

export type NavigationItem = {
  label: string;
  href: string;
  /** Ruta base que debe coincidir para considerar el enlace activo. */
  pathname: string;
  /** Operación filtrada por el enlace (Comprar/Arrendar). */
  operation: PropertyOperation | null;
  /** Si coincide solo con la ruta exacta o también con sus subrutas. */
  matchSubpaths: boolean;
  /** Estilo destacado (llamada a la acción). */
  isCallToAction: boolean;
};

/** Navegación pública inicial (spec §7). */
export const PUBLIC_NAVIGATION_ITEMS: readonly NavigationItem[] = [
  { label: "Inicio", href: "/", pathname: "/", operation: null, matchSubpaths: false, isCallToAction: false },
  { label: "Propiedades", href: "/properties", pathname: "/properties", operation: null, matchSubpaths: true, isCallToAction: false },
  { label: "Comprar", href: "/properties?operation=SALE", pathname: "/properties", operation: "SALE", matchSubpaths: false, isCallToAction: false },
  { label: "Arrendar", href: "/properties?operation=RENT", pathname: "/properties", operation: "RENT", matchSubpaths: false, isCallToAction: false },
  { label: "Ingresar", href: "/login", pathname: "/login", operation: null, matchSubpaths: false, isCallToAction: true },
];

function matchesPathname(item: NavigationItem, currentPathname: string): boolean {
  if (currentPathname === item.pathname) {
    return true;
  }
  return item.matchSubpaths && currentPathname.startsWith(`${item.pathname}/`);
}

/**
 * Devuelve el `href` del elemento de navegación que corresponde a la URL actual,
 * o `null` si ninguno coincide.
 *
 * `operation` es el valor crudo del parámetro `?operation=` de la URL; los valores
 * no reconocidos se tratan como ausentes.
 */
export function getActiveNavigationHref(
  items: readonly NavigationItem[],
  currentPathname: string,
  operation: string | null,
): string | null {
  const currentOperation = isPropertyOperation(operation) ? operation : null;
  const isDetailPage = currentPathname !== "/properties" && currentPathname.startsWith("/properties/");

  const activeItem = items.find((item) => {
    if (!matchesPathname(item, currentPathname)) {
      return false;
    }
    // En el detalle de una propiedad la operación de la URL no aplica.
    const effectiveOperation = isDetailPage ? null : currentOperation;
    return item.operation === effectiveOperation;
  });

  return activeItem?.href ?? null;
}
