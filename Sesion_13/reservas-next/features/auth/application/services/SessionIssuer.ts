import { RefreshToken } from "../../domain/entities/RefreshToken";
import type { AuthUser } from "../../domain/entities/AuthUser";
import type { RefreshTokenRepository } from "../../domain/repositories/RefreshTokenRepository";
import type { AccessTokenService } from "../ports/AccessTokenService";
import type { RefreshTokenGenerator } from "../ports/RefreshTokenGenerator";
import { toAuthUserDTO, type AuthSessionDTO } from "../dto/AuthDTO";

interface IssuedRefreshToken {
  token: string;
  hash: string;
  expiresAt: Date;
}

/** Emite el par access + refresh token. Lo comparten Login y RefreshSession. */
export class SessionIssuer {
  constructor(
    private readonly accessTokens: AccessTokenService,
    private readonly refreshTokenGenerator: RefreshTokenGenerator,
    private readonly refreshTokens: RefreshTokenRepository,
    private readonly refreshTokenTtlSeconds: number,
  ) {}

  /** Login: abre una sesión nueva. */
  async start(user: AuthUser): Promise<AuthSessionDTO> {
    const refresh = this.newRefreshToken();
    const session = await this.refreshTokens.create({
      userId: user.id,
      tokenHash: refresh.hash,
      expiresAt: refresh.expiresAt,
    });
    return this.toDTO(user, session.id, refresh);
  }

  /**
   * Refresh: misma sesión (mismo `sid`) con un refresh token nuevo; el anterior deja de servir.
   * null si otra petición ya rotó este token.
   */
  async rotate(user: AuthUser, session: RefreshToken): Promise<AuthSessionDTO | null> {
    const refresh = this.newRefreshToken();
    const rotated = await this.refreshTokens.rotate(session, refresh.hash, refresh.expiresAt);
    return rotated ? this.toDTO(user, session.id, refresh) : null;
  }

  private newRefreshToken(): IssuedRefreshToken {
    const token = this.refreshTokenGenerator.generate();
    return {
      token,
      hash: this.refreshTokenGenerator.hash(token),
      expiresAt: RefreshToken.expirationFrom(this.refreshTokenTtlSeconds),
    };
  }

  private async toDTO(user: AuthUser, sessionId: string, refresh: IssuedRefreshToken): Promise<AuthSessionDTO> {
    const access = await this.accessTokens.sign({
      id: user.id,
      email: user.email,
      role: user.role,
      sessionId,
    });

    return {
      tokenType: "Bearer",
      accessToken: access.token,
      accessTokenExpiresAt: access.expiresAt.toISOString(),
      refreshToken: refresh.token,
      refreshTokenExpiresAt: refresh.expiresAt.toISOString(),
      user: toAuthUserDTO(user),
    };
  }
}
