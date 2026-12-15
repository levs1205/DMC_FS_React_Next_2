"use client";

import { ConfirmDialog } from "@/shared/ui/ConfirmDialog";
import { formatDate } from "@/shared/ui/format";
import { useReservationSearch } from "./useReservationSearch";
import { ReservationFilters } from "./ReservationFilters";
import { ReservationsTable } from "./ReservationsTable";

export function BackofficeReservations() {
  const {
    result,
    error,
    loading,
    notice,
    search,
    goToPage,
    toCancel,
    cancelling,
    askCancel,
    dismissCancel,
    confirmCancel,
  } = useReservationSearch();

  return (
    <>
      <ReservationFilters loading={loading} onSearch={search} />

      {error && (
        <p role="alert" className="mensaje mensaje--error">
          {error}
        </p>
      )}

      {notice && (
        <p role="status" className="mensaje mensaje--exito">
          {notice}
        </p>
      )}

      {result && (
        <section aria-labelledby="reservas-titulo" aria-busy={loading}>
          <h2 id="reservas-titulo" className="resultados__titulo">
            {result.total === 1 ? "1 reserva" : `${result.total} reservas`}
          </h2>

          <ReservationsTable reservations={result.items} onCancel={askCancel} />

          {result.totalPages > 1 && (
            <nav className="paginacion" aria-label="Paginación">
              <button
                type="button"
                className="boton boton--secundario boton--chico"
                disabled={loading || result.page <= 1}
                onClick={() => goToPage(result.page - 1)}
              >
                Anterior
              </button>
              <span>
                Página {result.page} de {result.totalPages}
              </span>
              <button
                type="button"
                className="boton boton--secundario boton--chico"
                disabled={loading || result.page >= result.totalPages}
                onClick={() => goToPage(result.page + 1)}
              >
                Siguiente
              </button>
            </nav>
          )}
        </section>
      )}

      {!result && loading && <p className="mensaje">Cargando reservas…</p>}

      <ConfirmDialog
        open={toCancel !== null}
        title="¿Cancelar la reserva?"
        confirmLabel="Sí, cancelar reserva"
        busy={cancelling}
        onConfirm={confirmCancel}
        onCancel={dismissCancel}
      >
        {toCancel && (
          <p>
            Se cancelará la reserva <strong>{toCancel.code}</strong> de{" "}
            <strong>{toCancel.guest.fullName}</strong> ({toCancel.roomName}, del{" "}
            {formatDate(toCancel.startDate)} al {formatDate(toCancel.endDate)}). La habitación
            quedará libre para esas fechas. Esta acción no se puede deshacer.
          </p>
        )}
      </ConfirmDialog>
    </>
  );
}
