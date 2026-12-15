import type { AuthUser } from "../../domain/entities/AuthUser";
import type { UserRole } from "../../domain/value-objects/UserRole";
import type { Portal } from "../../domain/value-objects/Portal";

export interface LoginInput {
  email: string;
  password: string;
  /** Portal desde el que se inicia sesión. Si se indica, solo entran los roles de ese portal. */
  portal?: Portal;
}

export interface RefreshTokenInput {
  refreshToken: string;
}

/** Identidad que viaja dentro del access token. Es lo que devuelve requireUser(). */
export interface AuthenticatedUser {
  id: string;
  email: string;
  role: UserRole;
}

export interface AuthUserDTO {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
}

/** Respuesta de login y refresh. Las fechas de expiración sirven al front para el maxAge de las cookies. */
export interface AuthSessionDTO {
  tokenType: "Bearer";
  accessToken: string;
  accessTokenExpiresAt: string;
  refreshToken: string;
  refreshTokenExpiresAt: string;
  user: AuthUserDTO;
}

export function toAuthUserDTO(user: AuthUser): AuthUserDTO {
  return { id: user.id, email: user.email, fullName: user.fullName, role: user.role };
}
