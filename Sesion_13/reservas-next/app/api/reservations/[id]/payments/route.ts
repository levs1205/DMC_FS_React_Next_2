import { handleRoute } from "@/shared/api/handleRoute";
import { paymentsController } from "@/features/payments/infrastructure/container";

type Context = RouteContext<"/api/reservations/[id]/payments">;

// GET /api/reservations/RES-XXXXXXXX/payments → último pago de la reserva
export const GET = handleRoute<Context>(async (_request, { params }) =>
  paymentsController.latest((await params).id),
);

// POST /api/reservations/RES-XXXXXXXX/payments  (header Idempotency-Key: <uuid v4>)
// → pago PENDING con la URL de Checkout Pro de Mercado Pago
export const POST = handleRoute<Context>(async (request, { params }) =>
  paymentsController.start(request, (await params).id),
);
