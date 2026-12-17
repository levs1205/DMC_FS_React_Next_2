import type { PaymentStatus } from "../domain/value-objects/PaymentStatus";

interface PaymentResultView {
  title: string;
  message: string;
  /** Variante de .mensaje (estilo del recuadro). */
  tone: "exito" | "error" | "neutro";
}

/** Resultado según NUESTRO estado: es el que decide si se cobró. */
export const PAYMENT_RESULT: Record<PaymentStatus, PaymentResultView> = {
  PAID: {
    title: "¡Pago realizado con éxito!",
    message: "Tu reserva está confirmada. Te esperamos.",
    tone: "exito",
  },
  PENDING: {
    title: "Tu pago está en proceso",
    message: "Estamos esperando la confirmación de Mercado Pago.",
    tone: "neutro",
  },
  FAILED: {
    title: "No se pudo completar el pago",
    message: "No se realizó ningún cobro. Tu reserva sigue pendiente: puedes intentarlo de nuevo.",
    tone: "error",
  },
  REFUNDED: {
    title: "Pago devuelto",
    message: "El pago fue devuelto y la reserva quedó cancelada.",
    tone: "neutro",
  },
};

/** status_detail de Mercado Pago: solo explica el motivo al usuario. */
const STATUS_DETAIL_MESSAGE: Record<string, string> = {
  waiting_payment: "Mercado Pago está esperando que completes el pago.",
  in_process: "Tu pago está en revisión.",
  pending_review_manual: "Tu pago está en revisión.",
  high_risk: "El pago fue rechazado por seguridad. Prueba con otro medio de pago.",
  rejected_by_issuer: "Tu banco rechazó el pago. Prueba con otra tarjeta.",
  insufficient_amount: "La tarjeta no tiene fondos suficientes.",
  bad_filled_card_data: "Revisa los datos de la tarjeta.",
  card_disabled: "La tarjeta está deshabilitada. Comunícate con tu banco.",
  required_call_for_authorize: "Tu banco pide que autorices el pago por teléfono.",
  amount_limit_exceeded: "El monto supera el límite de tu medio de pago.",
  max_attempts_exceeded: "Superaste el número de intentos permitidos.",
  expired: "El plazo para pagar venció.",
  canceled: "El pago fue cancelado.",
  partially_refunded: "Se devolvió una parte del pago.",
};

export function statusDetailMessage(statusDetail: string | null): string | null {
  return statusDetail ? (STATUS_DETAIL_MESSAGE[statusDetail] ?? null) : null;
}
