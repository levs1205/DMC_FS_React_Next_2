import type { RefreshToken, RefreshTokenProps } from "../entities/RefreshToken";

export type NewRefreshToken = Omit<RefreshTokenProps, "id">;

/** Puerto de persistencia de sesiones (refresh tokens, guardados y buscados por su hash). */
export interface RefreshTokenRepository {
  /** Crea la sesión y devuelve su id (el `sid` del access token). */
  create(token: NewRefreshToken): Promise<RefreshToken>;
  findByHash(tokenHash: string): Promise<RefreshToken | null>;
  /**
   * Rotación: reemplaza el hash de la sesión por uno nuevo. Debe ser atómico: si dos
   * peticiones rotan el mismo token a la vez, solo una lo logra (las demás reciben false).
   */
  rotate(current: RefreshToken, newTokenHash: string, newExpiresAt: Date): Promise<boolean>;
  /** true si la sesión existe, es del usuario y no expiró. Se consulta en cada petición protegida. */
  isActive(sessionId: string, userId: string): Promise<boolean>;
  /** Idempotente: no falla si el token ya no existe. */
  delete(tokenHash: string): Promise<void>;
  /** Limpieza: borra las sesiones vencidas del usuario para que la tabla no crezca. */
  deleteExpiredByUser(userId: string, now?: Date): Promise<void>;
}
