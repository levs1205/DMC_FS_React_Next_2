import { DomainError } from "@/shared/domain/DomainError";
import type { UserRole } from "../domain/value-objects/UserRole";
import type { AuthenticatedUser } from "../application/dto/AuthDTO";
import type { RequireUser } from "./requireUser";

/**
 * Devuelve el usuario autenticado si su rol está entre los permitidos.
 * Sin sesión → UNAUTHORIZED (401). Con sesión pero otro rol → FORBIDDEN (403).
 */
export type RequireRole = (...roles: readonly UserRole[]) => Promise<AuthenticatedUser>;

export function createRequireRole(requireUser: RequireUser): RequireRole {
  return async (...roles) => {
    const user = await requireUser();

    if (!roles.includes(user.role)) {
      throw new DomainError("No tienes permiso para acceder a este recurso", "FORBIDDEN");
    }
    return user;
  };
}
