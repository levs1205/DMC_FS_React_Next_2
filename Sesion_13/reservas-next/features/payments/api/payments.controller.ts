import type { NextRequest } from "next/server";
import { validate } from "@/shared/api/validation/validate";
import type { RequireUser } from "@/features/auth/api/requireUser";
import { idempotencyKeySchema } from "./validators/IdempotencyKeyValidator";
import type { StartCheckout } from "../application/use-cases/StartCheckout";
import type { GetReservationPayment } from "../application/use-cases/GetReservationPayment";

export interface PaymentUseCases {
  startCheckout: StartCheckout;
  getLatest: GetReservationPayment;
}

/** Endpoints del huésped: pagos de sus propias reservas. */
export class PaymentsController {
  constructor(
    private readonly useCases: PaymentUseCases,
    private readonly requireGuest: RequireUser,
  ) {}

  /** Repetir la petición con la misma Idempotency-Key devuelve el mismo pago. */
  async start(request: NextRequest, code: string): Promise<Response> {
    const user = await this.requireGuest();
    const { idempotencyKey } = validate(idempotencyKeySchema, {
      idempotencyKey: request.headers.get("idempotency-key") ?? undefined,
    });
    const payment = await this.useCases.startCheckout.execute(user, code, idempotencyKey);
    return Response.json(payment, { status: 201 });
  }

  async latest(code: string): Promise<Response> {
    const user = await this.requireGuest();
    return Response.json(await this.useCases.getLatest.execute(user.id, code));
  }
}
