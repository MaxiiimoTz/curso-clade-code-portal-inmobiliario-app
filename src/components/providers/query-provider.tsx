"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        retry: 1,
        refetchOnWindowFocus: false,
      },
    },
  });
}

/** Proveedor de TanStack Query: caché compartida de las peticiones REST del navegador. */
export function QueryProvider({ children }: { children: ReactNode }) {
  // Un cliente por montaje del árbol (no compartido entre peticiones del servidor).
  const [queryClient] = useState(createQueryClient);
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
