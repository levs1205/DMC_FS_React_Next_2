import { apiClient } from "@/shared/infrastructure/client/apiClient";
import type { AuthSessionDTO, LoginInput } from "../../application/dto/AuthDTO";

/** El servidor deja la sesión en cookies httpOnly; el front no guarda los tokens. */
export function login(input: LoginInput) {
  return apiClient.post<AuthSessionDTO>("/api/auth/login", input);
}

/** Sin body: el servidor toma el refresh token de su cookie. */
export function logout() {
  return apiClient.post<void>("/api/auth/logout", {});
}
