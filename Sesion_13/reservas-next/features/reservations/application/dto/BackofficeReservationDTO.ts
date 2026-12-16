import type {
  GuestSummary,
  Pagination,
  ReservationSearchCriteria,
  ReservationWithGuest,
} from "../../domain/repositories/ReservationSearchRepository";
import { toReservationDTO, type ReservationDTO } from "./ReservationDTO";

export type SearchReservationsInput = ReservationSearchCriteria & Pagination;

export interface BackofficeReservationDTO extends ReservationDTO {
  guest: GuestSummary;
}

export interface ReservationPageDTO {
  items: BackofficeReservationDTO[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export function toBackofficeReservationDTO({ reservation, guest }: ReservationWithGuest): BackofficeReservationDTO {
  return { ...toReservationDTO(reservation), guest: { fullName: guest.fullName, email: guest.email } };
}
