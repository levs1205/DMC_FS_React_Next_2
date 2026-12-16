import type { AuthenticatedUser } from "../dto/AuthDTO";

/** Contenido del access token: la identidad del usuario + la sesión a la que pertenece. */
export interface AccessTokenClaims extends AuthenticatedUser {
  sessionId: string;
}

export interface SignedAccessToken {
  token: string;
  expiresAt: Date;
}

/** Access token de vida corta. No se guarda en la BD: se invalida al eliminar su sesión. */
export interface AccessTokenService {
  sign(claims: AccessTokenClaims): Promise<SignedAccessToken>;
  /** null si el token es inválido, está alterado o expiró. */
  verify(token: string): Promise<AccessTokenClaims | null>;
}
