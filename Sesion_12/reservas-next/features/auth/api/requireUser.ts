import { cache } from "react";
import { cookies, headers } from "next/headers";
import type { AuthenticateUser } from "../application/use-cases/AuthenticateUser";
import type { AuthenticatedUser } from "../application/dto/AuthDTO";

/** Cookie en la que el front guarda el access token (httpOnly, Secure, SameSite). */
export const ACCESS_TOKEN_COOKIE = "access_token";

/** Devuelve el usuario autenticado o lanza UNAUTHORIZED (401). */
export type RequireUser = () => Promise<AuthenticatedUser>;

/**
 * requireUser() se llama al inicio de cada endpoint protegido.
 * Acepta el token en `Authorization: Bearer <token>` (clientes de API) o en la cookie
 * `access_token` (navegador). Con `cache`, en un mismo render se verifica una sola vez.
 */
export function createRequireUser(authenticate: AuthenticateUser): RequireUser {
  return cache(async () => authenticate.execute(await readAccessToken()));
}

async function readAccessToken(): Promise<string | null> {
  const [scheme, token] = (await headers()).get("authorization")?.split(" ") ?? [];
  if (scheme?.toLowerCase() === "bearer" && token) return token;

  return (await cookies()).get(ACCESS_TOKEN_COOKIE)?.value ?? null;
}
