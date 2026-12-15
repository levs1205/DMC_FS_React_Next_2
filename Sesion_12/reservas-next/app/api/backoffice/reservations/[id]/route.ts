import { handleRoute } from "@/shared/api/handleRoute";
import { backofficeReservationsController } from "@/features/reservations/infrastructure/container";

type Context = RouteContext<"/api/backoffice/reservations/[id]">;

// DELETE /api/backoffice/reservations/RES-XXXXXXXX → la reserva (de cualquier huésped) pasa a CANCELLED
export const DELETE = handleRoute<Context>(async (_request, { params }) =>
  backofficeReservationsController.cancel((await params).id),
);
