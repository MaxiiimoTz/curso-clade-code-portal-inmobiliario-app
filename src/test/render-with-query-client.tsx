import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";

/**
 * Renderiza con un QueryClient aislado y sin reintentos automáticos. Usa `wrapper`
 * para que `rerender` conserve el mismo proveedor (y su caché).
 */
export function renderWithQueryClient(element: ReactElement) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  function QueryClientWrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  }
  return render(element, { wrapper: QueryClientWrapper });
}
