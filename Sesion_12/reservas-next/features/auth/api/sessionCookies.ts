import type { AuthSessionDTO } from "../application/dto/AuthDTO";

/** Cookies donde el navegador guarda la sesión. httpOnly: el JavaScript del front no puede leerlas. */
export const ACCESS_TOKEN_COOKIE = "access_token";
export const REFRESH_TOKEN_COOKIE = "refresh_token";

interface SessionCookieOptions {
  httpOnly: boolean;
  secure: boolean;
  sameSite: "lax";
  path: string;
  maxAge: number;
}

/** Lo que tienen en común `cookies()` (Route Handlers) y `NextResponse.cookies` (proxy). */
export interface CookieWriter {
  set(name: string, value: string, options: SessionCookieOptions): unknown;
}

// SameSite=Lax: el navegador no envía las cookies en peticiones POST/DELETE desde otros sitios (CSRF).
// path "/": el proxy necesita el refresh token en las páginas para renovar la sesión.
const BASE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
} as const;

/** Segundos que faltan para la fecha ISO. maxAge no depende del reloj del navegador (expires sí). */
function secondsUntil(isoDate: string, now = Date.now()): number {
  return Math.max(0, Math.floor((new Date(isoDate).getTime() - now) / 1000));
}

/** Cada cookie vive lo mismo que su token: al vencer el access token, el navegador lo descarta. */
export function writeSessionCookies(cookies: CookieWriter, session: AuthSessionDTO): void {
  cookies.set(ACCESS_TOKEN_COOKIE, session.accessToken, {
    ...BASE_OPTIONS,
    maxAge: secondsUntil(session.accessTokenExpiresAt),
  });
  cookies.set(REFRESH_TOKEN_COOKIE, session.refreshToken, {
    ...BASE_OPTIONS,
    maxAge: secondsUntil(session.refreshTokenExpiresAt),
  });
}

export function clearSessionCookies(cookies: CookieWriter): void {
  for (const name of [ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE]) {
    cookies.set(name, "", { ...BASE_OPTIONS, maxAge: 0 });
  }
}
