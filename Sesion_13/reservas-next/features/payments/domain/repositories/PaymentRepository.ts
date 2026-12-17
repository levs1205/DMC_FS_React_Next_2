import type { Payment } from "../entities/Payment";

/** Puerto de persistencia de pagos. */
export interface PaymentRepository {
  /**
   * Guarda un pago nuevo. La clave de idempotencia es única en la BD:
   * devuelve false si otra petición ya guardó un pago con la misma clave.
   */
  create(payment: Payment): Promise<boolean>;
  /** Actualiza estado, detalle, referencia del proveedor y URL de checkout. */
  update(payment: Payment): Promise<void>;
  findByIdempotencyKey(idempotencyKey: string): Promise<Payment | null>;
  /** El pago más reciente de la reserva, en cualquier estado. */
  findLatestByReservation(reservationCode: string): Promise<Payment | null>;
}
