import { Suspense } from "react";
import type { Metadata } from "next";
import { PortalGuard } from "@/features/auth/ui/PortalGuard";
import { BackofficeReservations } from "@/features/reservations/ui/backoffice/BackofficeReservations";

export const metadata: Metadata = {
  title: "Backoffice · Reservas",
};

export default function BackofficeHome() {
  return (
    <>
      <header className="pagina__encabezado">
        <h1>Reservas</h1>
        <p>Busca reservas por huésped, código, estado o fechas, y cancélalas si es necesario.</p>
      </header>

      <Suspense fallback={<p className="mensaje">Cargando…</p>}>
        <PortalGuard portal="backoffice">
          <BackofficeReservations />
        </PortalGuard>
      </Suspense>
    </>
  );
}
