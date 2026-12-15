/**
 * UNAUTHORIZED: no hay sesión válida (no se sabe quién es).
 * FORBIDDEN: hay sesión, pero su rol no permite la acción.
 */
export type DomainErrorCode = "VALIDATION" | "NOT_FOUND" | "CONFLICT" | "UNAUTHORIZED" | "FORBIDDEN";

/** Error de reglas de negocio. No conoce HTTP: la capa api traduce el código a un status. */
export class DomainError extends Error {
  constructor(
    message: string,
    readonly code: DomainErrorCode = "VALIDATION",
  ) {
    super(message);
    this.name = "DomainError";
  }
}
