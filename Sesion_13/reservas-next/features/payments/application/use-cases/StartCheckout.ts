import { DomainError } from "@/shared/domain/DomainError";
import type { AuthenticatedUser } from "@/features/auth/application/dto/AuthDTO";
import type { Reservation } from "@/features/reservations/domain/entities/Reservation";
import type { ReservationRepository } from "@/features/reservations/domain/repositories/ReservationRepository";
import { Payment } from "../../domain/entities/Payment";
import type { PaymentRepository } from "../../domain/repositories/PaymentRepository";
import type { PaymentGateway } from "../ports/PaymentGateway";
import { toPaymentDTO, type PaymentDTO } from "../dto/PaymentDTO";

/** URL de la página de resultado del pago para una reserva. */
export type PaymentReturnUrl = (reservationCode: string) => string;

/**
 * Inicia el pago de una reserva con Checkout Pro y devuelve la URL a la que redirigir.
 *
 * Idempotencia: la misma clave devuelve siempre el mismo pago (no crea otra order).
 *   1. Se guarda el pago PENDING con su clave (única en la BD).
 *   2. Se crea la order en el proveedor con esa misma clave como X-Idempotency-Key.
 *   3. Se guarda la URL de checkout.
 * Si algo falla entre 2 y 3, al reintentar con la misma clave el proveedor devuelve
 * la misma order: no hay cobros ni órdenes duplicadas.
 */
export class StartCheckout {
  constructor(
    private readonly reservations: ReservationRepository,
    private readonly payments: PaymentRepository,
    private readonly gateway: PaymentGateway,
    private readonly returnUrl: PaymentReturnUrl,
  ) {}

  async execute(user: AuthenticatedUser, code: string, idempotencyKey: string): Promise<PaymentDTO> {
    const reservation = await this.reservations.findByCodeAndUser(code, user.id);
    if (!reservation) {
      throw new DomainError("Reserva no encontrada", "NOT_FOUND");
    }

    const payment = await this.findOrCreate(reservation, idempotencyKey);
    if (payment.needsCheckout) {
      payment.attachCheckout(
        await this.gateway.createCheckout({
          idempotencyKey: payment.idempotencyKey,
          amount: payment.amount,
          title: `Reserva ${reservation.code} · ${reservation.roomName}`,
          payerEmail: user.email,
          returnUrl: this.returnUrl(reservation.code),
        }),
      );
      await this.payments.update(payment);
    }
    return toPaymentDTO(payment);
  }

  private async findOrCreate(reservation: Reservation, idempotencyKey: string): Promise<Payment> {
    // Petición repetida (doble clic, reintento por red): el mismo pago.
    const existing = await this.payments.findByIdempotencyKey(idempotencyKey);
    if (existing) return this.ensureSameReservation(existing, reservation);

    // Un solo checkout vivo por reserva: si hay uno pendiente, se reutiliza.
    const latest = await this.payments.findLatestByReservation(reservation.code);
    if (latest?.status === "PENDING") return latest;

    const payment = Payment.start(reservation, idempotencyKey);
    if (await this.payments.create(payment)) return payment;

    // Otra petición con la misma clave lo guardó primero: se usa el suyo.
    const winner = await this.payments.findByIdempotencyKey(idempotencyKey);
    return this.ensureSameReservation(winner!, reservation);
  }

  private ensureSameReservation(payment: Payment, reservation: Reservation): Payment {
    if (payment.reservationCode !== reservation.code) {
      throw new DomainError("La clave de idempotencia ya se usó para otra reserva", "CONFLICT");
    }
    return payment;
  }
}
