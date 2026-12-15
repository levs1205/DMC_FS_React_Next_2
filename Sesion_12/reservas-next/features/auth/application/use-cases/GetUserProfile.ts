import { DomainError } from "@/shared/domain/DomainError";
import type { UserRepository } from "../../domain/repositories/UserRepository";
import { toAuthUserDTO, type AuthUserDTO } from "../dto/AuthDTO";

/** Datos para mostrar del usuario autenticado (el access token solo lleva id, email y rol). */
export class GetUserProfile {
  constructor(private readonly users: UserRepository) {}

  async execute(userId: string): Promise<AuthUserDTO> {
    const user = await this.users.findById(userId);

    if (!user) {
      throw new DomainError("Debes iniciar sesión para continuar", "UNAUTHORIZED");
    }
    return toAuthUserDTO(user);
  }
}
