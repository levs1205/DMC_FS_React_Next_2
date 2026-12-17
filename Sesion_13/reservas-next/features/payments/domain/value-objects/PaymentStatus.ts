export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";

/**
 * Transiciones permitidas:
 *   PENDING ──acreditado──▶ PAID ──devolución / contracargo──▶ REFUNDED
 *   PENDING ──rechazo, cancelación o vencimiento──▶ FAILED
 * FAILED → PAID y PENDING | FAILED → REFUNDED existen porque el proveedor manda: si se
 * perdió una notificación, el estado que consultamos puede saltarse un paso.
 * Nunca se retrocede (PAID → PENDING): un estado viejo que llegue tarde se ignora.
 */
const TRANSITIONS: Record<PaymentStatus, readonly PaymentStatus[]> = {
  PENDING: ["PAID", "FAILED", "REFUNDED"],
  FAILED: ["PAID", "REFUNDED"],
  PAID: ["REFUNDED"],
  REFUNDED: [],
};

export function canTransition(from: PaymentStatus, to: PaymentStatus): boolean {
  return TRANSITIONS[from].includes(to);
}
