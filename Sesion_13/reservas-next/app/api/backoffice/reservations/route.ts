import { handleRoute } from "@/shared/api/handleRoute";
import { backofficeReservationsController } from "@/features/reservations/infrastructure/container";

// GET /api/backoffice/reservations?guestName=&guestEmail=&code=&status=&checkInFrom=&checkInTo=&page=&pageSize=
// Solo personal interno (STAFF, ADMIN). Reservas de todos los huéspedes, paginadas.
export const GET = handleRoute((request) => backofficeReservationsController.search(request));
