import type { Booking, Prisma } from "@/generated/prisma/client";
import { fromDbDate, toDbDate } from "@/shared/infrastructure/db/dbDate";
import { DateRange } from "@/features/availability/domain/value-objects/DateRange";
import { Reservation } from "../../domain/entities/Reservation";
import type { ReservationSearchCriteria } from "../../domain/repositories/ReservationSearchRepository";

export type BookingWithRoom = Booking & { room: { name: string } };

/** Texto contenido, sin distinguir mayúsculas. undefined = sin filtro (Prisma lo ignora). */
function contains(value?: string): Prisma.StringFilter | undefined {
  return value ? { contains: value, mode: "insensitive" } : undefined;
}

/** Traducción Prisma (Booking) ⇄ dominio (Reservation). */
export const ReservationMapper = {
  toDomain(booking: BookingWithRoom): Reservation {
    return Reservation.restore({
      code: booking.code,
      userId: booking.userId,
      roomId: booking.roomId,
      roomName: booking.room.name,
      range: DateRange.create(fromDbDate(booking.checkIn), fromDbDate(booking.checkOut)),
      guests: booking.guests,
      nightlyRate: booking.nightlyRate.toNumber(),
      totalAmount: booking.totalAmount.toNumber(),
      status: booking.status,
      notes: booking.notes,
      createdAt: booking.createdAt,
    });
  },

  toCreateData(reservation: Reservation): Prisma.BookingUncheckedCreateInput {
    return {
      code: reservation.code,
      userId: reservation.userId,
      roomId: reservation.roomId,
      checkIn: toDbDate(reservation.range.start),
      checkOut: toDbDate(reservation.range.end),
      guests: reservation.guests,
      nightlyRate: reservation.nightlyRate,
      totalAmount: reservation.totalAmount,
      status: reservation.status,
      notes: reservation.notes,
      createdAt: reservation.createdAt,
    };
  },

  /** Filtros del backoffice → WHERE de Prisma. */
  toSearchWhere(criteria: ReservationSearchCriteria): Prisma.BookingWhereInput {
    const { guestName, guestEmail, code, status, checkInFrom, checkInTo } = criteria;

    return {
      code: contains(code),
      status,
      checkIn:
        checkInFrom || checkInTo
          ? {
              gte: checkInFrom ? toDbDate(checkInFrom) : undefined,
              lte: checkInTo ? toDbDate(checkInTo) : undefined,
            }
          : undefined,
      user: guestName || guestEmail ? { fullName: contains(guestName), email: contains(guestEmail) } : undefined,
    };
  },
};
