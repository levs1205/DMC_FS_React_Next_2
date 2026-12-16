import { PortalHeader, type PortalLink } from "@/features/auth/ui/PortalHeader";

const LINKS: PortalLink[] = [
  { href: "/intranet", label: "Inicio" },
  { href: "/intranet/reservas", label: "Nueva reserva" },
];

// El layout solo pinta el menú. Cada página valida la sesión por su cuenta (PortalGuard).
export default function IntranetLayout({ children }: LayoutProps<"/intranet">) {
  return (
    <>
      <PortalHeader portal="intranet" title="Intranet" links={LINKS} />
      {children}
    </>
  );
}
