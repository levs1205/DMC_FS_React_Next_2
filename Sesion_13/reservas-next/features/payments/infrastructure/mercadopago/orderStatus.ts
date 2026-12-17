import type { PaymentStatus } from "../../domain/value-objects/PaymentStatus";

/**
 * Estado de una order de Mercado Pago → estado de nuestro pago.
 * Solo `status` decide si se cobró; `status_detail` es el motivo (para el mensaje al usuario).
 */
const ORDER_STATUS_TO_PAYMENT: Record<string, PaymentStatus> = {
  created: "PENDING", // order creada; el comprador aún no paga
  action_required: "PENDING", // falta una acción del comprador
  processing: "PENDING", // se está procesando
  processed: "PAID", // pago acreditado → reserva CONFIRMED
  failed: "FAILED", // rechazo → permitir reintentar
  canceled: "FAILED",
  expired: "FAILED", // venció el plazo
  refunded: "REFUNDED", // devuelto → liberar la habitación
  charged_back: "REFUNDED", // contracargo
};

/** Un estado desconocido no cambia nada: PENDING no se alcanza desde ningún otro estado. */
export function toPaymentStatus(orderStatus: string): PaymentStatus {
  return ORDER_STATUS_TO_PAYMENT[orderStatus] ?? "PENDING";
}
