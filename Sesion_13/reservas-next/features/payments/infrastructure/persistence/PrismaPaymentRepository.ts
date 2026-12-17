import { Prisma, type PrismaClient } from "@/generated/prisma/client";
import type { Payment } from "../../domain/entities/Payment";
import type { PaymentRepository } from "../../domain/repositories/PaymentRepository";
import { PaymentMapper, withReservationCode } from "./PaymentMapper";

/** Violación de un índice único (P2002): aquí, la clave de idempotencia ya existe. */
function isUniqueViolation(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

export class PrismaPaymentRepository implements PaymentRepository {
  constructor(private readonly prisma: PrismaClient) {}

  /**
   * El índice único de idempotency_key es el que garantiza la idempotencia: si dos
   * peticiones con la misma clave llegan a la vez, solo una inserta; la otra recibe false.
   */
  async create(payment: Payment): Promise<boolean> {
    try {
      await this.prisma.payment.create({ data: PaymentMapper.toCreateData(payment) });
      return true;
    } catch (error) {
      if (isUniqueViolation(error)) return false;
      throw error;
    }
  }

  async update(payment: Payment): Promise<void> {
    await this.prisma.payment.update({
      where: { idempotencyKey: payment.idempotencyKey },
      data: PaymentMapper.toUpdateData(payment),
    });
  }

  async findByIdempotencyKey(idempotencyKey: string): Promise<Payment | null> {
    const record = await this.prisma.payment.findUnique({
      where: { idempotencyKey },
      include: withReservationCode,
    });
    return record ? PaymentMapper.toDomain(record) : null;
  }

  async findLatestByReservation(reservationCode: string): Promise<Payment | null> {
    const record = await this.prisma.payment.findFirst({
      where: { booking: { code: reservationCode } },
      include: withReservationCode,
      orderBy: { createdAt: "desc" },
    });
    return record ? PaymentMapper.toDomain(record) : null;
  }
}
