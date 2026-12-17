"use client";

import { useRef, useState } from "react";
import { startPayment } from "../infrastructure/client/paymentsApi";

/**
 * Inicia el pago y redirige a Checkout Pro.
 * La Idempotency-Key se crea una vez por intento: si la petición falla (red, doble clic)
 * se reintenta con la misma clave y el servidor devuelve el mismo pago, sin duplicarlo.
 */
export function useCheckout(reservationCode: string) {
  const idempotencyKey = useRef<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pay() {
    setLoading(true);
    setError(null);
    idempotencyKey.current ??= crypto.randomUUID();

    try {
      const payment = await startPayment(reservationCode, idempotencyKey.current);

      if (payment.status !== "PENDING" || !payment.checkoutUrl) {
        // Ese intento ya terminó (p. ej. venció): el siguiente clic usa una clave nueva.
        idempotencyKey.current = null;
        throw new Error("Tu intento de pago anterior ya terminó. Vuelve a intentarlo.");
      }
      window.location.assign(payment.checkoutUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocurrió un error inesperado");
      setLoading(false);
    }
  }

  return { pay, loading, error };
}
