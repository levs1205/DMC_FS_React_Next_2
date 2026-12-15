import type { Portal } from "../domain/value-objects/Portal";

interface PortalRoutes {
  /** Página de inicio del portal (a donde se llega tras iniciar sesión). */
  home: string;
  login: string;
}

export const PORTAL_ROUTES: Record<Portal, PortalRoutes> = {
  intranet: { home: "/intranet", login: "/login" },
  backoffice: { home: "/backoffice", login: "/backoffice/login" },
};
