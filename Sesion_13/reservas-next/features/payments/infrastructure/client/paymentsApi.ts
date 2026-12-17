import { apiClient } from "@/shared/infrastructure/client/apiClient";
import type { PaymentDTO } from "../../application/dto/PaymentDTO";

const paymentsUrl = (code: string) => `/api/reservations/${encodeURIComponent(code)}/payments`;

/** Inicia el pago con Checkout Pro. Reintentar con la misma clave devuelve el mismo pago. */
export function startPayment(code: string, idempotencyKey: string) {
  return apiClient.post<PaymentDTO>(paymentsUrl(code), {}, { "Idempotency-Key": idempotencyKey });
}

export function getLatestPayment(code: string) {
  return apiClient.get<PaymentDTO>(paymentsUrl(code));
}
