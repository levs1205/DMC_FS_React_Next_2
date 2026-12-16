import { apiClient } from "@/shared/infrastructure/client/apiClient";
import type { ReservationDTO } from "../../application/dto/ReservationDTO";
import type {
  ReservationPageDTO,
  SearchReservationsInput,
} from "../../application/dto/BackofficeReservationDTO";

export function searchReservations(input: Partial<SearchReservationsInput>) {
  return apiClient.get<ReservationPageDTO>("/api/backoffice/reservations", { ...input });
}

export function cancelReservationByStaff(code: string) {
  return apiClient.delete<ReservationDTO>(`/api/backoffice/reservations/${encodeURIComponent(code)}`);
}
