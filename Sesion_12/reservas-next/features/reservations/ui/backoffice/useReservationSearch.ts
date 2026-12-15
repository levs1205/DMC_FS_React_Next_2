"use client";

import { useCallback, useEffect, useState } from "react";
import type { ReservationSearchCriteria } from "../../domain/repositories/ReservationSearchRepository";
import type {
  BackofficeReservationDTO,
  ReservationPageDTO,
} from "../../application/dto/BackofficeReservationDTO";
import {
  cancelReservationByStaff,
  searchReservations,
} from "../../infrastructure/client/backofficeReservationsApi";

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : "Ocurrió un error inesperado";
}

/** Estado del backoffice: filtrar → paginar → cancelar una reserva (con confirmación). */
export function useReservationSearch() {
  const [criteria, setCriteria] = useState<ReservationSearchCriteria>({});
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<ReservationPageDTO | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  // Cada búsqueda incrementa la versión: así "volver a buscar" con los mismos filtros también recarga.
  const [version, setVersion] = useState(0);

  const [toCancel, setToCancel] = useState<BackofficeReservationDTO | null>(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    let ignore = false; // descarta respuestas de búsquedas anteriores que lleguen tarde

    searchReservations({ ...criteria, page })
      .then((data) => {
        if (ignore) return;
        setResult(data);
        setError(null);
      })
      .catch((err) => {
        if (!ignore) setError(errorMessage(err));
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [criteria, page, version]);

  const reload = useCallback(() => {
    setLoading(true);
    setVersion((current) => current + 1);
  }, []);

  const search = (next: ReservationSearchCriteria) => {
    setNotice(null);
    setCriteria(next);
    setPage(1);
    reload();
  };

  const goToPage = (next: number) => {
    setNotice(null);
    setPage(next);
    reload();
  };

  const confirmCancel = async () => {
    if (!toCancel) return;
    setCancelling(true);
    try {
      const cancelled = await cancelReservationByStaff(toCancel.code);
      setNotice(`La reserva ${cancelled.code} de ${toCancel.guest.fullName} fue cancelada.`);
      setToCancel(null);
      reload();
    } catch (err) {
      setError(errorMessage(err));
      setToCancel(null);
    } finally {
      setCancelling(false);
    }
  };

  return {
    result,
    error,
    loading,
    notice,
    search,
    goToPage,
    toCancel,
    cancelling,
    askCancel: setToCancel,
    dismissCancel: () => setToCancel(null),
    confirmCancel,
  };
}
