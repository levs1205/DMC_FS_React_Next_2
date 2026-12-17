import { prisma } from "@/shared/infrastructure/db/prisma";
import { availabilityRepository } from "@/features/availability/infrastructure/container";
import { requireGuest, requireStaff } from "@/features/auth/infrastructure/container";
import { PrismaReservationRepository } from "./persistence/PrismaReservationRepository";
import { CreateReservation } from "../application/use-cases/CreateReservation";
import { ListReservations } from "../application/use-cases/ListReservations";
import { GetReservation } from "../application/use-cases/GetReservation";
import { CancelReservation } from "../application/use-cases/CancelReservation";
import { SearchReservations } from "../application/use-cases/SearchReservations";
import { CancelReservationByStaff } from "../application/use-cases/CancelReservationByStaff";
import { ReservationsController } from "../api/reservations.controller";
import { BackofficeReservationsController } from "../api/backofficeReservations.controller";

// Una sola implementación cubre ambos puertos (ReservationRepository y ReservationSearchRepository).
// Se exporta porque los pagos confirman o cancelan la reserva.
export const reservationRepository = new PrismaReservationRepository(prisma);

export const reservationsController = new ReservationsController(
  {
    create: new CreateReservation(availabilityRepository, reservationRepository),
    list: new ListReservations(reservationRepository),
    get: new GetReservation(reservationRepository),
    cancel: new CancelReservation(reservationRepository),
  },
  requireGuest,
);

export const backofficeReservationsController = new BackofficeReservationsController(
  {
    search: new SearchReservations(reservationRepository),
    cancel: new CancelReservationByStaff(reservationRepository),
  },
  requireStaff,
);
