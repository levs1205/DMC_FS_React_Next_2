import type { NextRequest } from "next/server";
import { validate } from "@/shared/api/validation/validate";
import type { RequireUser } from "@/features/auth/api/requireUser";
import { searchReservationsSchema } from "./validators/SearchReservationsValidator";
import type { SearchReservations } from "../application/use-cases/SearchReservations";
import type { CancelReservationByStaff } from "../application/use-cases/CancelReservationByStaff";

export interface BackofficeReservationUseCases {
  search: SearchReservations;
  cancel: CancelReservationByStaff;
}

/**
 * Endpoints del personal interno. Separado de ReservationsController: otro actor y otros permisos.
 * `requireStaff` lo decide la composición (requireRole con los roles del backoffice).
 */
export class BackofficeReservationsController {
  constructor(
    private readonly useCases: BackofficeReservationUseCases,
    private readonly requireStaff: RequireUser,
  ) {}

  async search(request: NextRequest): Promise<Response> {
    // Primero la sesión: sin permisos no se informa nada sobre los filtros (401/403 antes que 400).
    await this.requireStaff();
    const query = Object.fromEntries(request.nextUrl.searchParams);
    const input = validate(searchReservationsSchema, query);
    return Response.json(await this.useCases.search.execute(input));
  }

  async cancel(code: string): Promise<Response> {
    await this.requireStaff();
    return Response.json(await this.useCases.cancel.execute(code));
  }
}
