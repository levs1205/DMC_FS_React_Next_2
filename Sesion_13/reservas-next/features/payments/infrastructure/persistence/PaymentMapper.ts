import type { Payment as PaymentModel, Prisma } from "@/generated/prisma/client";
import { Payment } from "../../domain/entities/Payment";

export type PaymentWithReservation = PaymentModel & { booking: { code: string } };

export const withReservationCode = { booking: { select: { code: true } } } as const;

/** Traducción Prisma (Payment) ⇄ dominio (Payment). */
export const PaymentMapper = {
  toDomain(record: PaymentWithReservation): Payment {
    return Payment.restore({
      idempotencyKey: record.idempotencyKey,
      reservationCode: record.booking.code,
      amount: record.amount.toNumber(),
      currency: record.currency,
      status: record.status,
      statusDetail: record.statusDetail,
      providerRef: record.providerRef,
      checkoutUrl: record.checkoutUrl,
      paidAt: record.paidAt,
      createdAt: record.createdAt,
    });
  },

  toCreateData(payment: Payment): Prisma.PaymentCreateInput {
    return {
      booking: { connect: { code: payment.reservationCode } },
      idempotencyKey: payment.idempotencyKey,
      amount: payment.amount,
      currency: payment.currency,
      method: "MERCADO_PAGO",
      status: payment.status,
      createdAt: payment.createdAt,
    };
  },

  toUpdateData(payment: Payment): Prisma.PaymentUpdateInput {
    return {
      status: payment.status,
      statusDetail: payment.statusDetail,
      providerRef: payment.providerRef,
      checkoutUrl: payment.checkoutUrl,
      paidAt: payment.paidAt,
    };
  },
};
