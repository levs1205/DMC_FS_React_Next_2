import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { requirePortalProfile } from "@/features/auth/ui/requirePortalUser";

export const metadata: Metadata = {
  title: "Intranet",
};

export default function Intranet() {
  return (
    <Suspense fallback={<p className="mensaje">Cargando…</p>}>
      <Welcome />
    </Suspense>
  );
}

async function Welcome() {
  const user = await requirePortalProfile("intranet");

  return (
    <>
      <header className="pagina__encabezado">
        <h1>¡Hola, {user.fullName}!</h1>
        <p>Bienvenido a tu intranet. Desde aquí puedes gestionar tus reservas.</p>
      </header>

      <ul className="lista accesos">
        <li>
          <Link href="/intranet/reservas" className="acceso">
            <span className="acceso__titulo">Nueva reserva</span>
            <span>Busca habitaciones disponibles y reserva tu próxima estadía.</span>
          </Link>
        </li>
      </ul>
    </>
  );
}
