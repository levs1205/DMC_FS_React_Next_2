import type { Reservation } from "@/features/reservations/domain/entities/Reservation";
import { canTransition } from "@/features/reservations/domain/value-objects/ReservationStatus";
import type { Payment } from "../entities/Payment";

/**
 * Lleva la reserva al estado que corresponde a su pago. Devuelve true si cambió.
 *   PAID     → reserva CONFIRMED.
 *   REFUNDED → reserva CANCELLED (libera la habitación).
 *   PENDING | FAILED → la reserva sigue PENDING (se puede reintentar el pago).
 * Idempotente: si la reserva ya está en ese estado (o no puede llegar a él), no hace nada.
 */
export function syncReservationWithPayment(reservation: Reservation, payment: Payment): boolean {
  if (payment.status === "PAID" && canTransition(reservation.status, "CONFIRMED")) {
    reservation.confirm();
    return true;
  }
  if (payment.status === "REFUNDED" && canTransition(reservation.status, "CANCELLED")) {
    reservation.cancel();
    return true;
  }
  return false;
}
