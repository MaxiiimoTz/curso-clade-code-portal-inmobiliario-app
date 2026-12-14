/** Error de una petición a la API REST, con el estado HTTP y el mensaje devuelto por el servidor. */
export class ApiRequestError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
  }
}

export const NETWORK_ERROR_MESSAGE = "No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.";
const UNEXPECTED_RESPONSE_MESSAGE = "Ocurrió un error inesperado. Inténtalo nuevamente más tarde.";

function isApiErrorBody(body: unknown): body is { message: string } {
  return typeof body === "object" && body !== null && typeof (body as { message?: unknown }).message === "string";
}

/**
 * Ejecuta una petición GET y devuelve el JSON. Ante una respuesta no exitosa lanza
 * ApiRequestError con el mensaje de la API (formato `{ message, status }`).
 */
export async function requestJson<ResponseBody>(path: string, init: RequestInit = {}): Promise<ResponseBody> {
  let response: Response;
  try {
    response = await fetch(path, { ...init, headers: { Accept: "application/json", ...init.headers } });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    throw new ApiRequestError(NETWORK_ERROR_MESSAGE, 0);
  }

  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiRequestError(isApiErrorBody(body) ? body.message : UNEXPECTED_RESPONSE_MESSAGE, response.status);
  }
  return body as ResponseBody;
}
