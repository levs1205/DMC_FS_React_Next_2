import type { Reservation } from "../entities/Reservation";
import type { ReservationStatus } from "../value-objects/ReservationStatus";

/** Filtros del backoffice. Todos son opcionales y se combinan con Y. */
export interface ReservationSearchCriteria {
  /** Coincidencia parcial, sin distinguir mayúsculas. */
  guestName?: string;
  guestEmail?: string;
  code?: string;
  status?: ReservationStatus;
  /** Rango de fechas de check-in (AAAA-MM-DD), ambos extremos incluidos. */
  checkInFrom?: string;
  checkInTo?: string;
}

export interface Pagination {
  page: number;
  pageSize: number;
}

export interface GuestSummary {
  fullName: string;
  email: string;
}

export interface ReservationWithGuest {
  reservation: Reservation;
  guest: GuestSummary;
}

export interface ReservationSearchResult {
  items: ReservationWithGuest[];
  total: number;
}

/**
 * Puerto de consulta del backoffice: reservas de todos los usuarios, con los datos del huésped.
 * Va separado de ReservationRepository para que el flujo del huésped no dependa de él.
 */
export interface ReservationSearchRepository {
  search(criteria: ReservationSearchCriteria, pagination: Pagination): Promise<ReservationSearchResult>;
}
