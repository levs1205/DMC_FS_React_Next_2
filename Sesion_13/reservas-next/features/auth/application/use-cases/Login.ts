import { DomainError } from "@/shared/domain/DomainError";
import { canAccessPortal } from "../../domain/value-objects/Portal";
import type { UserRepository } from "../../domain/repositories/UserRepository";
import type { RefreshTokenRepository } from "../../domain/repositories/RefreshTokenRepository";
import type { PasswordHasher } from "../ports/PasswordHasher";
import type { SessionIssuer } from "../services/SessionIssuer";
import type { AuthSessionDTO, LoginInput } from "../dto/AuthDTO";

export class Login {
  constructor(
    private readonly users: UserRepository,
    private readonly refreshTokens: RefreshTokenRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly sessions: SessionIssuer,
  ) {}

  async execute({ email, password, portal }: LoginInput): Promise<AuthSessionDTO> {
    const user = await this.users.findByEmail(email);
    // Se verifica aunque el usuario no exista: mismo tiempo de respuesta en ambos casos.
    const validPassword = await this.passwordHasher.verify(password, user?.passwordHash ?? null);

    // Mismo mensaje para correo inexistente y contraseña incorrecta (no revela qué correos existen).
    if (!user || !validPassword) {
      throw new DomainError("Correo o contraseña incorrectos", "UNAUTHORIZED");
    }

    // Se comprueba después de la contraseña: así no revela el rol de cuentas ajenas.
    if (portal && !canAccessPortal(user.role, portal)) {
      throw new DomainError("Tu cuenta no tiene acceso a este portal", "FORBIDDEN");
    }

    await this.refreshTokens.deleteExpiredByUser(user.id);
    return this.sessions.start(user);
  }
}
