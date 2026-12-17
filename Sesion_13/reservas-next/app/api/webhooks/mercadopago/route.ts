import { handleRoute } from "@/shared/api/handleRoute";
import { mercadoPagoWebhookController } from "@/features/payments/infrastructure/container";

// POST /api/webhooks/mercadopago?data.id=ORD...&type=order
// Lo llama Mercado Pago (sin sesión): la autenticidad se valida con el header x-signature.
export const POST = handleRoute((request) => mercadoPagoWebhookController.handle(request));
