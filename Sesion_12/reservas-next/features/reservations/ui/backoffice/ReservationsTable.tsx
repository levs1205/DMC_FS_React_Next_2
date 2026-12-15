import { formatDate, formatMoney } from "@/shared/ui/format";
import { STATUS_LABEL, canTransition } from "../../domain/value-objects/ReservationStatus";
import type { BackofficeReservationDTO } from "../../application/dto/BackofficeReservationDTO";

interface ReservationsTableProps {
  reservations: BackofficeReservationDTO[];
  onCancel: (reservation: BackofficeReservationDTO) => void;
}

export function ReservationsTable({ reservations, onCancel }: ReservationsTableProps) {
  if (reservations.length === 0) {
    return <p className="mensaje">No se encontraron reservas con estos filtros.</p>;
  }

  return (
    <div className="tabla-contenedor">
      <table className="tabla">
        <thead>
          <tr>
            <th scope="col">Código</th>
            <th scope="col">Huésped</th>
            <th scope="col">Habitación</th>
            <th scope="col">Check-in</th>
            <th scope="col">Check-out</th>
            <th scope="col" className="tabla__numero">Huéspedes</th>
            <th scope="col" className="tabla__numero">Total</th>
            <th scope="col">Estado</th>
            <th scope="col">
              <span className="solo-lectores">Acciones</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {reservations.map((reservation) => (
            <tr key={reservation.code}>
              <td>
                <code>{reservation.code}</code>
              </td>
              <td>
                <span className="tabla__principal">{reservation.guest.fullName}</span>
                <span className="tabla__secundario">{reservation.guest.email}</span>
              </td>
              <td>{reservation.roomName}</td>
              <td>{formatDate(reservation.startDate)}</td>
              <td>{formatDate(reservation.endDate)}</td>
              <td className="tabla__numero">{reservation.guests}</td>
              <td className="tabla__numero">{formatMoney(reservation.totalAmount)}</td>
              <td>
                <span className={`estado estado--${reservation.status.toLowerCase()}`}>
                  {STATUS_LABEL[reservation.status]}
                </span>
              </td>
              <td>
                {/* Mismas reglas que el dominio: solo PENDING y CONFIRMED se pueden cancelar. */}
                {canTransition(reservation.status, "CANCELLED") && (
                  <button
                    type="button"
                    className="boton boton--peligro boton--chico"
                    aria-label={`Cancelar la reserva ${reservation.code}`}
                    onClick={() => onCancel(reservation)}
                  >
                    Cancelar
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
