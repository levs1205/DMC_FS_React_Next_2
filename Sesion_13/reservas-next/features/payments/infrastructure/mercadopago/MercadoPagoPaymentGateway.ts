import { MercadoPagoConfig, MPNotFoundError, Order } from "mercadopago";
import type { Checkout } from "../../domain/entities/Payment";
import type { CheckoutRequest, PaymentGateway, ProviderOrder } from "../../application/ports/PaymentGateway";
import { toPaymentStatus } from "./orderStatus";

/**
 * Adaptador de Mercado Pago con el SDK oficial: Orders API con Checkout Pro (redirección).
 * Docs: https://www.mercadopago.com.pe/developers/es/reference/online-payments/checkout-pro/create-order/post
 */
export class MercadoPagoPaymentGateway implements PaymentGateway {
  private orders?: Order;

  /** El access token se lee al primer uso: así `next build` no exige la variable. */
  constructor(private readonly accessToken: () => string) {}

  async createCheckout(request: CheckoutRequest): Promise<Checkout> {
    const order = await this.client().create({
      body: toOrderBody(request),
      // Siempre nuestra clave: el SDK genera una al azar si no se indica, y la misma
      // clave es la que hace que reintentar devuelva la misma order.
      requestOptions: { idempotencyKey: request.idempotencyKey },
    });

    if (!order.id || !order.checkout_url) {
      throw new Error(`Mercado Pago no devolvió la URL de Checkout Pro (order ${order.id})`);
    }
    return { providerRef: order.id, checkoutUrl: order.checkout_url };
  }

  async findOrder(providerRef: string): Promise<ProviderOrder | null> {
    try {
      const order = await this.client().get({ id: providerRef });

      return {
        providerRef: order.id ?? providerRef,
        idempotencyKey: order.external_reference ?? "",
        status: toPaymentStatus(order.status ?? ""),
        statusDetail: order.status_detail ?? null,
      };
    } catch (error) {
      if (error instanceof MPNotFoundError) return null;
      throw error;
    }
  }

  private client(): Order {
    this.orders ??= new Order(new MercadoPagoConfig({ accessToken: this.accessToken() }));
    return this.orders;
  }
}

/** Checkout Pro en Orders API: type "online" + processing_mode "manual". */
function toOrderBody({ idempotencyKey, amount, title, payerEmail, returnUrl }: CheckoutRequest) {
  const total = amount.toFixed(2); // la API recibe montos como texto con 2 decimales

  return {
    type: "online",
    processing_mode: "manual",
    external_reference: idempotencyKey,
    total_amount: total,
    description: title,
    payer: { email: payerEmail },
    items: [{ title, unit_price: total, quantity: 1 }],
    config: {
      online: {
        success_url: returnUrl,
        failure_url: returnUrl,
        pending_url: returnUrl,
        // Mercado Pago solo redirige automáticamente a URLs https (no a localhost).
        ...(returnUrl.startsWith("https://") && { auto_return: "approved" as const }),
      },
    },
  };
}
