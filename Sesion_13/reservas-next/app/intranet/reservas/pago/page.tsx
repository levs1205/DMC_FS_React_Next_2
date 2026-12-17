import { Suspense } from "react";
import type { Metadata } from "next";
import { PortalGuard } from "@/features/auth/ui/PortalGuard";
import { PaymentResult } from "@/features/payments/ui/PaymentResult";

export const metadata: Metadata = {
  title: "Pago de tu reserva",
};

type Props = PageProps<"/intranet/reservas/pago">;

// /intranet/reservas/pago?reserva=RES-XXXXXXXX
// Aquí vuelve el comprador desde Checkout Pro (success_url, failure_url y pending_url).
export default function PagoReserva({ searchParams }: Props) {
  return (
    <>
      <header className="pagina__encabezado">
        <h1>Pago de tu reserva</h1>
      </header>

      <Suspense fallback={<p className="mensaje">Cargando…</p>}>
        <PortalGuard portal="intranet">
          <Result searchParams={searchParams} />
        </PortalGuard>
      </Suspense>
    </>
  );
}

async function Result({ searchParams }: Pick<Props, "searchParams">) {
  const { reserva } = await searchParams;

  if (typeof reserva !== "string" || !reserva) {
    return <p className="mensaje mensaje--error">Falta indicar la reserva.</p>;
  }
  return <PaymentResult reservationCode={reserva} />;
}
