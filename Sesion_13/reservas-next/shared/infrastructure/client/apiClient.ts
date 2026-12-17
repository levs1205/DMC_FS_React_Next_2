export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  const body = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(body?.error?.message ?? "Ocurrió un error inesperado", response.status);
  }

  return body as T;
}

type QueryParams = Record<string, string | number | undefined>;

/** Los filtros vacíos (undefined o "") no se envían. */
function withQuery(url: string, params?: QueryParams): string {
  const entries = Object.entries(params ?? {})
    .filter(([, value]) => value !== undefined && value !== "")
    .map(([key, value]) => [key, String(value)]);
  return entries.length > 0 ? `${url}?${new URLSearchParams(entries)}` : url;
}

export const apiClient = {
  get: <T>(url: string, params?: QueryParams) => request<T>(withQuery(url, params)),
  post: <T>(url: string, body: unknown, headers?: Record<string, string>) =>
    request<T>(url, { method: "POST", body: JSON.stringify(body), headers }),
  delete: <T>(url: string) => request<T>(url, { method: "DELETE" }),
};
