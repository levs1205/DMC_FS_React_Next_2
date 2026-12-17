import type { Payment } from "../../domain/entities/Payment";
import type { PaymentStatus } from "../../domain/value-objects/PaymentStatus";

export interface PaymentDTO {
  reservationCode: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  /** Motivo del estado (ej. waiting_payment, high_risk): para el mensaje al usuario. */
  statusDetail: string | null;
  /** URL de Checkout Pro a la que se redirige al comprador. */
  checkoutUrl: string | null;
  paidAt: string | null;
  createdAt: string;
}

export function toPaymentDTO(payment: Payment): PaymentDTO {
  return {
    reservationCode: payment.reservationCode,
    amount: payment.amount,
    currency: payment.currency,
    status: payment.status,
    statusDetail: payment.statusDetail,
    checkoutUrl: payment.checkoutUrl,
    paidAt: payment.paidAt?.toISOString() ?? null,
    createdAt: payment.createdAt.toISOString(),
  };
}
