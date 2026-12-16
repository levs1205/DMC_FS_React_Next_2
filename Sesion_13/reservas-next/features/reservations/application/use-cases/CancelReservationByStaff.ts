import { DomainError } from "@/shared/domain/DomainError";
import type { ReservationRepository } from "../../domain/repositories/ReservationRepository";
import { toReservationDTO, type ReservationDTO } from "../dto/ReservationDTO";

/**
 * Backoffice: el personal cancela la reserva de cualquier huésped.
 * Las reglas son las mismas que para el huésped (Reservation.cancel); solo cambia quién la busca.
 */
export class CancelReservationByStaff {
  constructor(private readonly reservations: ReservationRepository) {}

  async execute(code: string): Promise<ReservationDTO> {
    const reservation = await this.reservations.findByCode(code);

    if (!reservation) {
      throw new DomainError("Reserva no encontrada", "NOT_FOUND");
    }

    reservation.cancel();
    await this.reservations.updateStatus(reservation);
    return toReservationDTO(reservation);
  }
}
