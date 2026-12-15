import type { NextRequest } from "next/server";
import { renewSession } from "@/features/auth/infrastructure/container";

/**
 * Antes de las rutas con sesión: si el access token (5 min) ya venció pero queda el
 * refresh token, renueva la sesión. La autorización la siguen haciendo requireRole
 * (endpoints) y PortalGuard (páginas); el proxy no bloquea ni redirige.
 */
export function proxy(request: NextRequest) {
  return renewSession(request);
}

export const config = {
  // Constantes: Next.js las analiza en el build.
  matcher: [
    "/intranet/:path*",
    "/backoffice/:path*",
    "/api/reservations/:path*",
    "/api/backoffice/:path*",
  ],
};
