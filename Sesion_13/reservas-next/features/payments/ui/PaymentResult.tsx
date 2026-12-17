"use client";

import Link from "next/link";
import { formatMoney } from "@/shared/ui/format";
import type { PaymentDTO } from "../application/dto/PaymentDTO";
import { PAYMENT_RESULT, statusDetailMessage } from "./paymentMessages";
import { PayButton } from "./PayButton";
import { usePaymentStatus } from "./usePaymentStatus";

/**
 * Página de retorno desde Checkout Pro (aprobado, rechazado o pendiente).
 * El resultado sale de nuestro estado del pago, no de la URL de retorno: la URL la
 * puede escribir cualquiera; el estado solo lo cambia la consulta a Mercado Pago.
 */
export function PaymentResult({ reservationCode }: { reservationCode: string }) {
  const { payment, error, loading, reload } = usePaymentStatus(reservationCode);

  if (error) {
    return (
      <>
        <p role="alert" className="mensaje mensaje--error">
          {error}
        </p>
        <BackLinks />
      </>
    );
  }
  if (!payment) {
    return <p className="mensaje">Consultando el estado de tu pago…</p>;
  }

  return (
    <>
      <ResultMessage payment={payment} />

      {payment.status === "PENDING" && (
        <div className="acciones">
          <button type="button" className="boton boton--secundario" disabled={loading} onClick={reload}>
            {loading ? "Consultando…" : "Actualizar estado"}
          </button>
          {/* Si salió de Mercado Pago sin terminar, puede volver al mismo checkout. */}
          {payment.checkoutUrl && (
            <a className="boton boton--primario" href={payment.checkoutUrl}>
              Continuar el pago
            </a>
          )}
        </div>
      )}

      {/* Reintentar crea un pago nuevo (otra Idempotency-Key) y vuelve a Checkout Pro. */}
      {payment.status === "FAILED" && (
        <PayButton reservationCode={payment.reservationCode} label="Reintentar el pago" />
      )}

      <BackLinks />
    </>
  );
}

function ResultMessage({ payment }: { payment: PaymentDTO }) {
  const { title, message, tone } = PAYMENT_RESULT[payment.status];
  const detail = statusDetailMessage(payment.statusDetail);

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`mensaje ${tone === "neutro" ? "" : `mensaje--${tone}`}`}
    >
      <h2>{title}</h2>
      <p>
        Reserva <strong>{payment.reservationCode}</strong> · {formatMoney(payment.amount)}
      </p>
      <p>{message}</p>
      {detail && <p>{detail}</p>}
    </div>
  );
}

function BackLinks() {
  return (
    <p className="pago__enlaces">
      <Link href="/intranet">Volver al inicio</Link>
      <Link href="/intranet/reservas">Hacer otra reserva</Link>
    </p>
  );
}
