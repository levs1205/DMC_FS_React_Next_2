import { USER_ROLES, type UserRole } from "./UserRole";

/**
 * Portales de la aplicación:
 *  - intranet: huéspedes (clientes del hotel).
 *  - backoffice: personal interno.
 */
export const PORTALS = ["intranet", "backoffice"] as const;

export type Portal = (typeof PORTALS)[number];

/** Cada rol entra a un solo portal. Al ser un Record, un rol nuevo obliga a asignarle portal. */
const PORTAL_BY_ROLE: Record<UserRole, Portal> = {
  GUEST: "intranet",
  STAFF: "backoffice",
  ADMIN: "backoffice",
};

export function portalOf(role: UserRole): Portal {
  return PORTAL_BY_ROLE[role];
}

export function canAccessPortal(role: UserRole, portal: Portal): boolean {
  return PORTAL_BY_ROLE[role] === portal;
}

/** Roles admitidos en el portal (lo que recibe requireRole). */
export function rolesOf(portal: Portal): UserRole[] {
  return USER_ROLES.filter((role) => canAccessPortal(role, portal));
}

export function isPortal(value: unknown): value is Portal {
  return PORTALS.includes(value as Portal);
}
