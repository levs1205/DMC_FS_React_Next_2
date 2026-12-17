import { DomainError } from "@/shared/domain/DomainError";
import type { Reservation } from "@/features/reservations/domain/entities/Reservation";
import { canTransition, type PaymentStatus } from "../value-objects/PaymentStatus";

export interface PaymentProps {
  idempotencyKey: string;
  reservationCode: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  statusDetail: string | null;
  providerRef: string | null;
  checkoutUrl: string | null;
  paidAt: Date | null;
  createdAt: Date;
}

export interface Checkout {
  providerRef: string;
  checkoutUrl: string;
}

export interface ProviderStatus {
  providerRef: string;
  status: PaymentStatus;
  statusDetail: string | null;
}

const CURRENCY = "PEN";

/**
 * Un intento de pago de una reserva. Se identifica por su clave de idempotencia:
 * la misma clave es la fila en la BD, el X-Idempotency-Key y el external_reference
 * de la order en el proveedor. Si un intento falla, se paga con otro (otra clave).
 */
export class Payment {
  readonly idempotencyKey: string;
  readonly reservationCode: string;
  readonly amount: number;
  readonly currency: string;
  readonly createdAt: Date;
  private _status: PaymentStatus;
  private _statusDetail: string | null;
  private _providerRef: string | null;
  private _checkoutUrl: string | null;
  private _paidAt: Date | null;

  private constructor(props: PaymentProps) {
    this.idempotencyKey = props.idempotencyKey;
    this.reservationCode = props.reservationCode;
    this.amount = props.amount;
    this.currency = props.currency;
    this.createdAt = props.createdAt;
    this._status = props.status;
    this._statusDetail = props.statusDetail;
    this._providerRef = props.providerRef;
    this._checkoutUrl = props.checkoutUrl;
    this._paidAt = props.paidAt;
  }

  /** El monto sale de la reserva (nunca del cliente) y solo se paga una reserva pendiente. */
  static start(reservation: Reservation, idempotencyKey: string): Payment {
    if (reservation.status !== "PENDING") {
      throw new DomainError("Solo se puede pagar una reserva pendiente de pago", "CONFLICT");
    }

    return new Payment({
      idempotencyKey,
      reservationCode: reservation.code,
      amount: reservation.totalAmount,
      currency: CURRENCY,
      status: "PENDING",
      statusDetail: null,
      providerRef: null,
      checkoutUrl: null,
      paidAt: null,
      createdAt: new Date(),
    });
  }

  /** Reconstruye un pago ya guardado. */
  static restore(props: PaymentProps): Payment {
    return new Payment(props);
  }

  get status(): PaymentStatus {
    return this._status;
  }

  get statusDetail(): string | null {
    return this._statusDetail;
  }

  get providerRef(): string | null {
    return this._providerRef;
  }

  get checkoutUrl(): string | null {
    return this._checkoutUrl;
  }

  get paidAt(): Date | null {
    return this._paidAt;
  }

  /** Pendiente y todavía sin order en el proveedor (p. ej. falló la llamada anterior). */
  get needsCheckout(): boolean {
    return this._status === "PENDING" && this._checkoutUrl === null;
  }

  attachCheckout({ providerRef, checkoutUrl }: Checkout): void {
    this._providerRef = providerRef;
    this._checkoutUrl = checkoutUrl;
  }

  /** true si la order es la de este pago (o el pago aún no tenía su order registrada). */
  isForOrder(providerRef: string): boolean {
    return this._providerRef === null || this._providerRef === providerRef;
  }

  /**
   * Aplica el estado de la order informado por el proveedor. Devuelve true si algo cambió.
   * Idempotente: la misma notificación repetida no cambia nada.
   */
  applyProviderStatus({ providerRef, status, statusDetail }: ProviderStatus): boolean {
    if (!this.isForOrder(providerRef)) return false;

    // Si se cayó la petición antes de guardar la order, la notificación la completa.
    const linked = this._providerRef === null;
    this._providerRef = providerRef;

    const sameState = status === this._status && statusDetail === this._statusDetail;
    const isStale = status !== this._status && !canTransition(this._status, status);
    if (sameState || isStale) return linked;

    if (status === "PAID" && this._status !== "PAID") this._paidAt = new Date();
    this._status = status;
    this._statusDetail = statusDetail;
    return true;
  }
}
