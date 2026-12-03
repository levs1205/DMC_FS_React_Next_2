import type { UserRole } from "../value-objects/UserRole";

/** Usuario visto desde la autenticación: datos de identidad + hash de su contraseña. */
export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  passwordHash: string;
}
