export type PaginationItem = { type: "page"; page: number } | { type: "ellipsis"; key: string };

/**
 * Páginas a mostrar en la paginación: siempre la primera y la última, la actual
 * y sus vecinas; los saltos se representan con puntos suspensivos.
 *
 * Ej.: página 5 de 10 → 1 … 4 5 6 … 10
 */
export function getPaginationItems(currentPage: number, totalPages: number, siblingCount = 1): PaginationItem[] {
  if (totalPages <= 1) {
    return totalPages === 1 ? [{ type: "page", page: 1 }] : [];
  }

  const visiblePages = new Set<number>([1, totalPages]);
  for (let offset = -siblingCount; offset <= siblingCount; offset += 1) {
    const page = currentPage + offset;
    if (page >= 1 && page <= totalPages) {
      visiblePages.add(page);
    }
  }

  const sortedPages = [...visiblePages].sort((firstPage, secondPage) => firstPage - secondPage);
  const items: PaginationItem[] = [];
  sortedPages.forEach((page, index) => {
    const previousPage = sortedPages[index - 1];
    if (previousPage !== undefined) {
      const gap = page - previousPage;
      if (gap === 2) {
        // Un solo número oculto: mejor mostrarlo que poner "…".
        items.push({ type: "page", page: previousPage + 1 });
      } else if (gap > 2) {
        items.push({ type: "ellipsis", key: `ellipsis-${previousPage}-${page}` });
      }
    }
    items.push({ type: "page", page });
  });
  return items;
}
