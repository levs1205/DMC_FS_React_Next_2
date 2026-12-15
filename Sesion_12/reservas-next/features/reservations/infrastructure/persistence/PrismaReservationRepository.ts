import { Prisma, type PrismaClient } from "@/generated/prisma/client";
import { AvailabilityMapper } from "@/features/availability/infrastructure/persistence/AvailabilityMapper";
import type { Reservation } from "../../domain/entities/Reservation";
import type { ReservationRepository } from "../../domain/repositories/ReservationRepository";
import type {
  Pagination,
  ReservationSearchCriteria,
  ReservationSearchRepository,
  ReservationSearchResult,
} from "../../domain/repositories/ReservationSearchRepository";
import { ReservationMapper } from "./ReservationMapper";

const withRoomName = { room: { select: { name: true } } } as const;
const withRoomAndGuest = {
  ...withRoomName,
  user: { select: { fullName: true, email: true } },
} as const;

// Con Serializable, PostgreSQL puede abortar una transacción por conflicto con otra
// (SQLSTATE 40001 → Prisma P2034). Es un fallo esperado: se reintenta.
const MAX_SERIALIZATION_ATTEMPTS = 3;

function isSerializationFailure(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2034";
}

export class PrismaReservationRepository implements ReservationRepository, ReservationSearchRepository {
  constructor(private readonly prisma: PrismaClient) {}

  /**
   * Comprueba y guarda en una transacción Serializable: si dos reservas simultáneas de la
   * misma habitación leen "libre" y ambas insertan, PostgreSQL aborta una de ellas (P2034).
   * Esa se reintenta y, al releer, ya ve la reserva ganadora y devuelve false.
   */
  async createIfRoomAvailable(reservation: Reservation): Promise<boolean> {
    for (let attempt = 1; ; attempt++) {
      try {
        return await this.prisma.$transaction(
          async (tx) => {
            const overlapping = await tx.booking.count({
              where: {
                roomId: reservation.roomId,
                ...AvailabilityMapper.overlappingBookings(reservation.range),
              },
            });
            if (overlapping > 0) return false;

            await tx.booking.create({ data: ReservationMapper.toCreateData(reservation) });
            return true;
          },
          { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
        );
      } catch (error) {
        if (attempt < MAX_SERIALIZATION_ATTEMPTS && isSerializationFailure(error)) continue;
        throw error;
      }
    }
  }

  async updateStatus(reservation: Reservation): Promise<void> {
    await this.prisma.booking.update({
      where: { code: reservation.code },
      data: { status: reservation.status },
    });
  }

  async findByUser(userId: string): Promise<Reservation[]> {
    const bookings = await this.prisma.booking.findMany({
      where: { userId },
      include: withRoomName,
      orderBy: { checkIn: "desc" },
    });
    return bookings.map(ReservationMapper.toDomain);
  }

  async findByCodeAndUser(code: string, userId: string): Promise<Reservation | null> {
    const booking = await this.prisma.booking.findFirst({
      where: { code, userId },
      include: withRoomName,
    });
    return booking ? ReservationMapper.toDomain(booking) : null;
  }

  async findByCode(code: string): Promise<Reservation | null> {
    const booking = await this.prisma.booking.findUnique({
      where: { code },
      include: withRoomName,
    });
    return booking ? ReservationMapper.toDomain(booking) : null;
  }

  async search(
    criteria: ReservationSearchCriteria,
    { page, pageSize }: Pagination,
  ): Promise<ReservationSearchResult> {
    const where = ReservationMapper.toSearchWhere(criteria);

    // Conteo y página en la misma transacción: el total corresponde a los mismos datos.
    const [total, bookings] = await this.prisma.$transaction([
      this.prisma.booking.count({ where }),
      this.prisma.booking.findMany({
        where,
        include: withRoomAndGuest,
        orderBy: [{ checkIn: "desc" }, { createdAt: "desc" }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    return {
      total,
      items: bookings.map((booking) => ({
        reservation: ReservationMapper.toDomain(booking),
        guest: booking.user,
      })),
    };
  }
}
