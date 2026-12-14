import type { ReactNode } from "react";

type PropertyListErrorProps = {
  message: string;
  onRetry: () => void;
  isRetrying: boolean;
};

/** Estado de error de un listado de propiedades, con opción de reintentar. */
export function PropertyListError({ message, onRetry, isRetrying }: PropertyListErrorProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-6 text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-100"
    >
      <p>No pudimos cargar las propiedades. {message}</p>
      <button
        type="button"
        onClick={onRetry}
        disabled={isRetrying}
        className="rounded-md bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:opacity-60"
      >
        {isRetrying ? "Reintentando…" : "Reintentar"}
      </button>
    </div>
  );
}

type PropertyListEmptyProps = {
  message: string;
  /** Acción opcional, por ejemplo un enlace para volver al inicio del catálogo. */
  children?: ReactNode;
};

/** Estado vacío de un listado de propiedades. */
export function PropertyListEmpty({ message, children }: PropertyListEmptyProps) {
  return (
    <div
      role="status"
      className="flex flex-col items-start gap-3 rounded-xl border border-dashed border-border p-6 text-muted-foreground"
    >
      <p>{message}</p>
      {children}
    </div>
  );
}
