import { InvalidWebhookSignatureError, WebhookSignatureValidator } from "mercadopago";
import type {
  WebhookSignature,
  WebhookSignatureVerifier,
} from "../../application/ports/WebhookSignatureVerifier";

/**
 * Valida el header x-signature de Mercado Pago con el validador del SDK oficial
 * (HMAC-SHA256 de "id:<data.id>;request-id:<x-request-id>;ts:<ts>;", en tiempo constante).
 */
export class MercadoPagoSignatureVerifier implements WebhookSignatureVerifier {
  constructor(private readonly secret: () => string) {}

  verify({ signature, requestId, dataId }: WebhookSignature): boolean {
    try {
      WebhookSignatureValidator.validate({
        xSignature: signature,
        xRequestId: requestId,
        // La documentación pide el data.id alfanumérico en minúsculas; el SDK no lo convierte.
        dataId: dataId?.toLowerCase(),
        secret: this.secret(),
      });
      return true;
    } catch (error) {
      if (error instanceof InvalidWebhookSignatureError) {
        console.warn(`Webhook de Mercado Pago rechazado: ${error.reason} (x-request-id ${error.requestId})`);
        return false;
      }
      throw error;
    }
  }
}
