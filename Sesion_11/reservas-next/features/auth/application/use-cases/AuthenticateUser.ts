import { DomainError } from "@/shared/domain/DomainError";
import type { RefreshTokenRepository } from "../../domain/repositories/RefreshTokenRepository";
import type { AccessTokenService } from "../ports/AccessTokenService";
import type { AuthenticatedUser } from "../dto/AuthDTO";

/**
 * Valida el access token en dos pasos:
 *  1. La firma y la expiración prueban que el token es auténtico (sin ir a la BD).
 *  2. La sesión (`sid`) debe seguir existiendo: tras el logout el registro ya no está
 *     y el access token deja de servir en ese mismo momento, aunque no haya expirado.
 */
export class AuthenticateUser {
  constructor(
    private readonly accessTokens: AccessTokenService,
    private readonly refreshTokens: RefreshTokenRepository,
  ) {}

  async execute(accessToken: string | null): Promise<AuthenticatedUser> {
    const claims = accessToken ? await this.accessTokens.verify(accessToken) : null;
    const active = claims ? await this.refreshTokens.isActive(claims.sessionId, claims.id) : false;

    if (!claims || !active) {
      throw new DomainError("Debes iniciar sesión para continuar", "UNAUTHORIZED");
    }
    return { id: claims.id, email: claims.email, role: claims.role };
  }
}
