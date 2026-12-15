import { NextResponse, type NextRequest } from "next/server";
import { DomainError } from "@/shared/domain/DomainError";
import type { RefreshSession } from "../application/use-cases/RefreshSession";
import { ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE, writeSessionCookies } from "./sessionCookies";

export type RenewSession = (request: NextRequest) => Promise<NextResponse>;

/**
 * Se ejecuta en el proxy, antes de las rutas protegidas.
 * El access token dura 5 minutos: cuando su cookie ya expiró pero queda el refresh token,
 * renueva la sesión (RefreshSession) y la deja lista para esta misma petición y las siguientes.
 *
 * No decide quién entra: eso lo hacen requireRole (endpoints) y requirePortalUser (páginas).
 * Si la renovación falla, la petición sigue sin sesión y esas capas responden 401 o redirigen al login.
 */
export function createSessionRenewal(refreshSession: RefreshSession): RenewSession {
  return async (request) => {
    const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;
    if (request.cookies.has(ACCESS_TOKEN_COOKIE) || !refreshToken) {
      return NextResponse.next();
    }

    try {
      const session = await refreshSession.execute({ refreshToken });

      // La cookie nueva viaja en la petición (la lee requireUser en este mismo render)…
      request.cookies.set(ACCESS_TOKEN_COOKIE, session.accessToken);
      const response = NextResponse.next({ request: { headers: request.headers } });
      // …y en la respuesta, para que el navegador la guarde.
      writeSessionCookies(response.cookies, session);
      return response;
    } catch (error) {
      // No se borran las cookies: si otra petición simultánea ya rotó el token, borrarlas
      // aquí podría pisar las cookies nuevas que esa otra respuesta le dio al navegador.
      if (error instanceof DomainError) return NextResponse.next();
      throw error;
    }
  };
}
