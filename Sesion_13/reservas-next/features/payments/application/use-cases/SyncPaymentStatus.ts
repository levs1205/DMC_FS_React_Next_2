import type { ReservationRepository } from "@/features/reservations/domain/repositories/ReservationRepository";
import type { PaymentRepository } from "../../domain/repositories/PaymentRepository";
import { syncReservationWithPayment } from "../../domain/services/syncReservationWithPayment";
import type { PaymentGateway } from "../ports/PaymentGateway";

/**
 * Lo dispara el webhook: el proveedor avisa que la order `providerRef` cambió.
 * No se confía en el cuerpo de la notificación: se consulta la order al proveedor.
 *
 * Idempotente (el proveedor reintenta y puede repetir avisos):
 * la reserva se actualiza antes que el pago. Si falla a mitad, el reintento vuelve a
 * encontrar el pago sin actualizar y completa lo que faltó; la reserva ya actualizada
 * no se vuelve a tocar.
 */
export class SyncPaymentStatus {
  constructor(
    private readonly gateway: PaymentGateway,
    private readonly payments: PaymentRepository,
    private readonly reservations: ReservationRepository,
  ) {}

  async execute(providerRef: string): Promise<void> {
    const order = await this.gateway.findOrder(providerRef);
    if (!order) return;

    const payment = await this.payments.findByIdempotencyKey(order.idempotencyKey);
    // Una order que no es nuestra (otra app u otra order con la misma referencia): se ignora.
    if (!payment?.isForOrder(order.providerRef)) return;

    const changed = payment.applyProviderStatus(order);

    const reservation = await this.reservations.findByCode(payment.reservationCode);
    if (reservation && syncReservationWithPayment(reservation, payment)) {
      await this.reservations.updateStatus(reservation);
    }

    if (changed) await this.payments.update(payment);
  }
}
