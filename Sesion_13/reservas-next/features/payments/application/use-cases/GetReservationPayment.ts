import { DomainError } from "@/shared/domain/DomainError";
import type { ReservationRepository } from "@/features/reservations/domain/repositories/ReservationRepository";
import type { Payment } from "../../domain/entities/Payment";
import type { PaymentRepository } from "../../domain/repositories/PaymentRepository";
import { toPaymentDTO, type PaymentDTO } from "../dto/PaymentDTO";
import type { SyncPaymentStatus } from "./SyncPaymentStatus";

/**
 * Último pago de una reserva del usuario (lo usa la página de retorno del pago).
 *
 * El webhook es quien actualiza los estados, pero puede tardar (o no llegar, en local
 * sin túnel). Si el pago sigue pendiente, se consulta la order al proveedor con el mismo
 * caso de uso del webhook: es idempotente, así que no importa cuál llegue primero.
 */
export class GetReservationPayment {
  constructor(
    private readonly reservations: ReservationRepository,
    private readonly payments: PaymentRepository,
    private readonly syncPayment: SyncPaymentStatus,
  ) {}

  async execute(userId: string, code: string): Promise<PaymentDTO> {
    const reservation = await this.reservations.findByCodeAndUser(code, userId);
    if (!reservation) {
      throw new DomainError("Reserva no encontrada", "NOT_FOUND");
    }

    const payment = await this.payments.findLatestByReservation(code);
    if (!payment) {
      throw new DomainError("La reserva todavía no tiene pagos", "NOT_FOUND");
    }

    const synced = await this.syncIfPending(payment);
    return toPaymentDTO(synced ?? payment);
  }

  /** Devuelve el pago actualizado, o null si no hacía falta (o el proveedor no respondió). */
  private async syncIfPending(payment: Payment): Promise<Payment | null> {
    if (payment.status !== "PENDING" || !payment.providerRef) return null;

    try {
      await this.syncPayment.execute(payment.providerRef);
      return await this.payments.findByIdempotencyKey(payment.idempotencyKey);
    } catch (error) {
      // Sin respuesta del proveedor se muestra el último estado conocido; el webhook lo corregirá.
      console.warn("No se pudo consultar el pago al proveedor:", error);
      return null;
    }
  }
}
