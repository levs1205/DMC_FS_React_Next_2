import { DomainError } from "@/shared/domain/DomainError";
import type { ReservationSearchRepository } from "../../domain/repositories/ReservationSearchRepository";
import {
  toBackofficeReservationDTO,
  type ReservationPageDTO,
  type SearchReservationsInput,
} from "../dto/BackofficeReservationDTO";

/** Backoffice: lista paginada de reservas de todos los huéspedes, con filtros. */
export class SearchReservations {
  constructor(private readonly reservations: ReservationSearchRepository) {}

  async execute({ page, pageSize, ...criteria }: SearchReservationsInput): Promise<ReservationPageDTO> {
    const { checkInFrom, checkInTo } = criteria;
    // Las fechas ISO (AAAA-MM-DD) se pueden comparar como texto.
    if (checkInFrom && checkInTo && checkInFrom > checkInTo) {
      throw new DomainError("La fecha «desde» no puede ser posterior a la fecha «hasta»");
    }

    const { items, total } = await this.reservations.search(criteria, { page, pageSize });

    return {
      items: items.map(toBackofficeReservationDTO),
      page,
      pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    };
  }
}
