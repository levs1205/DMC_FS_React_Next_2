import { Suspense } from "react";
import { NavLink } from "@/shared/ui/NavLink";
import { portalOf, type Portal } from "../domain/value-objects/Portal";
import { requirePortalProfile } from "./requirePortalUser";
import { PORTAL_ROUTES } from "./portalRoutes";
import { LogoutButton } from "./LogoutButton";

export interface PortalLink {
  href: string;
  label: string;
}

interface PortalHeaderProps {
  portal: Portal;
  title: string;
  links: PortalLink[];
}

/** Menú de un portal. Los enlaces son estáticos; solo el bloque del usuario espera la sesión. */
export function PortalHeader({ portal, title, links }: PortalHeaderProps) {
  return (
    <header className="menu">
      <span className="menu__titulo">{title}</span>

      <nav aria-label="Menú principal">
        <ul className="menu__enlaces">
          {links.map((link) => (
            <li key={link.href}>
              <NavLink href={link.href}>{link.label}</NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <Suspense fallback={<span className="menu__usuario" aria-hidden="true" />}>
        <UserMenu portal={portal} />
      </Suspense>
    </header>
  );
}

async function UserMenu({ portal }: { portal: Portal }) {
  const user = await requirePortalProfile(portal);

  return (
    <div className="menu__usuario">
      <span className="menu__nombre">{user.fullName}</span>
      {/* El login de regreso se decide por el rol del usuario. */}
      <LogoutButton loginPath={PORTAL_ROUTES[portalOf(user.role)].login} />
    </div>
  );
}
