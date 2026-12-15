import type { NextRequest } from "next/server";
import { validate } from "@/shared/api/validation/validate";
import { loginSchema } from "./validators/LoginValidator";
import { refreshTokenSchema } from "./validators/RefreshTokenValidator";
import type { Login } from "../application/use-cases/Login";
import type { RefreshSession } from "../application/use-cases/RefreshSession";
import type { Logout } from "../application/use-cases/Logout";

export interface AuthUseCases {
  login: Login;
  refresh: RefreshSession;
  logout: Logout;
}

// Las respuestas con tokens no deben quedar en ninguna caché (RFC 6749 §5.1).
const NO_STORE = { "Cache-Control": "no-store" };

export class AuthController {
  constructor(private readonly useCases: AuthUseCases) {}

  async login(request: NextRequest): Promise<Response> {
    const body = await request.json().catch(() => ({}));
    const input = validate(loginSchema, body);
    return Response.json(await this.useCases.login.execute(input), { headers: NO_STORE });
  }

  async refresh(request: NextRequest): Promise<Response> {
    const body = await request.json().catch(() => ({}));
    const input = validate(refreshTokenSchema, body);
    return Response.json(await this.useCases.refresh.execute(input), { headers: NO_STORE });
  }

  async logout(request: NextRequest): Promise<Response> {
    const body = await request.json().catch(() => ({}));
    const input = validate(refreshTokenSchema, body);
    await this.useCases.logout.execute(input);
    return new Response(null, { status: 204 });
  }
}
