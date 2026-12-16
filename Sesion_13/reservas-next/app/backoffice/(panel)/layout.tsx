import type { ReactNode } from "react";
import type { Metadata } from "next";
import { PortalHeader, type PortalLink } from "@/features/auth/ui/PortalHeader";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

const LINKS: PortalLink[] = [{ href: "/backoffice", label: "Reservas" }];

// Grupo (panel): las páginas del backoffice con menú. /backoffice/login queda fuera.
export default function BackofficeLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <PortalHeader portal="backoffice" title="Backoffice" links={LINKS} />
      {children}
    </>
  );
}
