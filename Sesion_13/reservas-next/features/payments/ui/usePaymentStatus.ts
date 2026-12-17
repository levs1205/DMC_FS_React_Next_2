"use client";

import { useCallback, useEffect, useState } from "react";
import type { PaymentDTO } from "../application/dto/PaymentDTO";
import { getLatestPayment } from "../infrastructure/client/paymentsApi";

// Mientras el pago siga pendiente se vuelve a consultar sola unas veces (~30 s).
const AUTO_REFRESH_MS = 5_000;
const MAX_AUTO_REFRESHES = 6;

/**
 * Último pago de la reserva. Al volver de Mercado Pago el pago puede seguir
 * procesándose unos segundos: se reconsulta solo y, después, con `reload`.
 */
export function usePaymentStatus(reservationCode: string) {
  const [payment, setPayment] = useState<PaymentDTO | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);
  const [autoRefreshes, setAutoRefreshes] = useState(0);

  useEffect(() => {
    let ignore = false; // descarta respuestas que lleguen tarde

    getLatestPayment(reservationCode)
      .then((data) => {
        if (ignore) return;
        setPayment(data);
        setError(null);
      })
      .catch((err) => {
        if (!ignore) setError(err instanceof Error ? err.message : "Ocurrió un error inesperado");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [reservationCode, version]);

  const reload = useCallback(() => {
    setLoading(true);
    setVersion((current) => current + 1);
  }, []);

  const isPending = payment?.status === "PENDING";

  useEffect(() => {
    if (!isPending || loading || autoRefreshes >= MAX_AUTO_REFRESHES) return;

    const timer = setTimeout(() => {
      setAutoRefreshes((current) => current + 1);
      reload();
    }, AUTO_REFRESH_MS);
    return () => clearTimeout(timer);
  }, [isPending, loading, autoRefreshes, reload]);

  return { payment, error, loading, reload };
}
