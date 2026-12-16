import type { NextRequest } from "next/server";
import { validate } from "@/shared/api/validation/validate";
import type { RequireUser } from "@/features/auth/api/requireUser";
import { createReservationSchema } from "./validators/CreateReservationValidator";
import type { CreateReservation } from "../application/use-cases/CreateReservation";
import type { ListReservations } from "../application/use-cases/ListReservations";
import type { GetReservation } from "../application/use-cases/GetReservation";
import type { CancelReservation } from "../application/use-cases/CancelReservation";

export interface ReservationUseCases {
  create: CreateReservation;
  list: ListReservations;
  get: GetReservation;
  cancel: CancelReservation;
}

/** Endpoints del huésped: siempre trabajan sobre las reservas del usuario autenticado. */
export class ReservationsController {
  constructor(
    private readonly useCases: ReservationUseCases,
    private readonly requireGuest: RequireUser,
  ) {}

  async create(request: NextRequest): Promise<Response> {
    const user = await this.requireGuest();
    const body = await request.json().catch(() => ({}));
    const input = validate(createReservationSchema, body);
    const reservation = await this.useCases.create.execute(user.id, input);
    return Response.json(reservation, { status: 201 });
  }

  async list(): Promise<Response> {
    const user = await this.requireGuest();
    return Response.json(await this.useCases.list.execute(user.id));
  }

  async findByCode(code: string): Promise<Response> {
    const user = await this.requireGuest();
    return Response.json(await this.useCases.get.execute(user.id, code));
  }

  async cancel(code: string): Promise<Response> {
    const user = await this.requireGuest();
    return Response.json(await this.useCases.cancel.execute(user.id, code));
  }
}
