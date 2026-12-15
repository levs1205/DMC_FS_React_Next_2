import type { RefreshTokenRepository } from "../../domain/repositories/RefreshTokenRepository";
import type { RefreshTokenGenerator } from "../ports/RefreshTokenGenerator";
import type { RefreshTokenInput } from "../dto/AuthDTO";

/**
 * Cierra la sesión eliminando su registro. Es idempotente: un token desconocido no da error.
 * Invalida ambos tokens a la vez: el refresh token ya no existe y los access tokens de esa
 * sesión (claim `sid`) son rechazados por AuthenticateUser aunque no hayan expirado.
 */
export class Logout {
  constructor(
    private readonly refreshTokens: RefreshTokenRepository,
    private readonly refreshTokenGenerator: RefreshTokenGenerator,
  ) {}

  async execute({ refreshToken }: RefreshTokenInput): Promise<void> {
    await this.refreshTokens.delete(this.refreshTokenGenerator.hash(refreshToken));
  }
}
