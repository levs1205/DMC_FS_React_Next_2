import { DomainError } from "@/shared/domain/DomainError";
import type { UserRepository } from "../../domain/repositories/UserRepository";
import type { RefreshTokenRepository } from "../../domain/repositories/RefreshTokenRepository";
import type { RefreshTokenGenerator } from "../ports/RefreshTokenGenerator";
import type { SessionIssuer } from "../services/SessionIssuer";
import type { AuthSessionDTO, RefreshTokenInput } from "../dto/AuthDTO";

/**
 * Renueva la sesión con rotación: se emite un refresh token nuevo y el usado deja de servir.
 * Así cada refresh token sirve una sola vez.
 */
export class RefreshSession {
  constructor(
    private readonly users: UserRepository,
    private readonly refreshTokens: RefreshTokenRepository,
    private readonly refreshTokenGenerator: RefreshTokenGenerator,
    private readonly sessions: SessionIssuer,
  ) {}

  async execute({ refreshToken }: RefreshTokenInput): Promise<AuthSessionDTO> {
    const session = await this.refreshTokens.findByHash(this.refreshTokenGenerator.hash(refreshToken));
    if (!session) {
      throw invalidSession();
    }

    if (session.isExpired()) {
      await this.refreshTokens.delete(session.tokenHash);
      throw invalidSession();
    }

    // Se relee el usuario: el nuevo access token lleva su rol actual.
    const user = await this.users.findById(session.userId);
    const renewed = user ? await this.sessions.rotate(user, session) : null;

    if (!renewed) {
      throw invalidSession();
    }
    return renewed;
  }
}

function invalidSession() {
  return new DomainError("La sesión expiró o no es válida. Inicia sesión nuevamente", "UNAUTHORIZED");
}
