"use client";

import { useCheckout } from "./useCheckout";

interface PayButtonProps {
  reservationCode: string;
  label?: string;
}

/** Botón que lleva al comprador a Checkout Pro de Mercado Pago. */
export function PayButton({ reservationCode, label = "Pagar con Mercado Pago" }: PayButtonProps) {
  const { pay, loading, error } = useCheckout(reservationCode);

  return (
    <>
      {error && (
        <p role="alert" className="mensaje mensaje--error">
          {error}
        </p>
      )}
      <div className="acciones">
        <button type="button" className="boton boton--primario" disabled={loading} onClick={pay}>
          {loading ? "Redirigiendo a Mercado Pago…" : label}
        </button>
      </div>
    </>
  );
}
