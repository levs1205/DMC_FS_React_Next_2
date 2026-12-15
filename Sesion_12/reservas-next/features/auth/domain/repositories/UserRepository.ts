import type { AuthUser } from "../entities/AuthUser";

/** Puerto de lectura de usuarios para la autenticación. */
export interface UserRepository {
  findByEmail(email: string): Promise<AuthUser | null>;
  findById(id: string): Promise<AuthUser | null>;
}
