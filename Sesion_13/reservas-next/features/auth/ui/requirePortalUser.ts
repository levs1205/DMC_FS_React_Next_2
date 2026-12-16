import { cache } from "react";
import { redirect } from "next/navigation";
import { DomainError } from "@/shared/domain/DomainError";
import { getUserProfile, requireRole } from "../infrastructure/container";
import { rolesOf, type Portal } from "../domain/value-objects/Portal";
import type { AuthenticatedUser, AuthUserDTO } from "../application/dto/AuthDTO";
import { PORTAL_ROUTES } from "./portalRoutes";

/**
 * requireRole para páginas (Server Components): en vez de responder 401/403,
 * envía al login del portal. Lee cookies, así que se llama dentro de un <Suspense>.
 */
export async function requirePortalUser(portal: Portal): Promise<AuthenticatedUser> {
  try {
    return await requireRole(...rolesOf(portal));
  } catch (error) {
    if (error instanceof DomainError && (error.code === "UNAUTHORIZED" || error.code === "FORBIDDEN")) {
      redirect(PORTAL_ROUTES[portal].login);
    }
    throw error;
  }
}

/**
 * Igual que requirePortalUser, pero con los datos para mostrar (nombre).
 * Con `cache`, el menú y la página comparten una sola consulta por render.
 */
export const requirePortalProfile = cache(async (portal: Portal): Promise<AuthUserDTO> => {
  const user = await requirePortalUser(portal);
  return getUserProfile.execute(user.id);
});
