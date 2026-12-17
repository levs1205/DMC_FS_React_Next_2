import type { NextRequest } from "next/server";
import { DomainError } from "@/shared/domain/DomainError";
import type { WebhookSignatureVerifier } from "../application/ports/WebhookSignatureVerifier";
import type { SyncPaymentStatus } from "../application/use-cases/SyncPaymentStatus";

/** Tipo de notificación de la Orders API. Otros tipos (payment, etc.) se ignoran. */
const ORDER_NOTIFICATION = "order";

interface Notification {
  type?: string;
  data?: { id?: string };
}

/**
 * Webhook de Mercado Pago. Responde 200 rápido: si responde otro código (o tarda más
 * de 22 s), Mercado Pago reintenta la notificación más tarde.
 */
export class MercadoPagoWebhookController {
  constructor(
    private readonly verifier: WebhookSignatureVerifier,
    private readonly syncPayment: SyncPaymentStatus,
  ) {}

  async handle(request: NextRequest): Promise<Response> {
    const { searchParams } = request.nextUrl;
    const body: Notification = await request.json().catch(() => ({}));
    // La firma se calcula con el data.id de la URL; el cuerpo es el respaldo.
    const dataId = searchParams.get("data.id") ?? body.data?.id ?? null;
    const type = searchParams.get("type") ?? body.type;

    const isAuthentic = this.verifier.verify({
      signature: request.headers.get("x-signature"),
      requestId: request.headers.get("x-request-id"),
      dataId,
    });
    if (!isAuthentic) {
      throw new DomainError("Firma de la notificación inválida", "UNAUTHORIZED");
    }

    if (type === ORDER_NOTIFICATION && dataId) {
      await this.syncPayment.execute(dataId);
    }
    return Response.json({ received: true });
  }
}
