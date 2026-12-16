import type { ReactNode } from "react";
import type { Portal } from "../domain/value-objects/Portal";
import { requirePortalUser } from "./requirePortalUser";

interface PortalGuardProps {
  portal: Portal;
  children: ReactNode;
}

/**
 * Muestra el contenido solo a los roles del portal; al resto lo envía a su login.
 * Cada página protegida lo usa (el layout no basta: no se vuelve a renderizar al navegar).
 * Va dentro de un <Suspense> porque lee las cookies de la petición.
 */
export async function PortalGuard({ portal, children }: PortalGuardProps) {
  await requirePortalUser(portal);
  return children;
}
