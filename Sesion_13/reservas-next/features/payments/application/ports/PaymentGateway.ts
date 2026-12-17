import type { Checkout, ProviderStatus } from "../../domain/entities/Payment";

export interface CheckoutRequest {
  /** Clave de idempotencia del pago: evita órdenes duplicadas y la identifica (external_reference). */
  idempotencyKey: string;
  amount: number;
  title: string;
  payerEmail: string;
  /** Página a la que vuelve el comprador al terminar (aprobado, rechazado o pendiente). */
  returnUrl: string;
}

/** Estado de una order en el proveedor, ya traducido a nuestro PaymentStatus. */
export interface ProviderOrder extends ProviderStatus {
  /** La clave de idempotencia con la que se creó (external_reference). */
  idempotencyKey: string;
}

/** Puerto hacia la pasarela de pagos (Mercado Pago). La aplicación no conoce su API. */
export interface PaymentGateway {
  createCheckout(request: CheckoutRequest): Promise<Checkout>;
  /** null si la order no existe (p. ej. una notificación de otra aplicación). */
  findOrder(providerRef: string): Promise<ProviderOrder | null>;
}
