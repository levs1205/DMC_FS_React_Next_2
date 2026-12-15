import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { validate } from "@/shared/api/validation/validate";
import { loginSchema } from "./validators/LoginValidator";
import { refreshTokenSchema } from "./validators/RefreshTokenValidator";
import { REFRESH_TOKEN_COOKIE, clearSessionCookies, writeSessionCookies } from "./sessionCookies";
import type { Login } from "../application/use-cases/Login";
import type { RefreshSession } from "../application/use-cases/RefreshSession";
import type { Logout } from "../application/use-cases/Logout";
import type { RefreshTokenInput } from "../application/dto/AuthDTO";

export interface AuthUseCases {
  login: Login;
  refresh: RefreshSession;
  logout: Logout;
}

// Las respuestas con tokens no deben quedar en ninguna caché (RFC 6749 §5.1).
const NO_STORE = { "Cache-Control": "no-store" };

/**
 * Sirve a dos tipos de cliente:
 *  - Clientes de API: reciben los tokens en el JSON y envían el refresh token en el body.
 *  - Navegador: además recibe los tokens en cookies httpOnly y, si el body no trae el
 *    refresh token, se toma de su cookie.
 */
export class AuthController {
  constructor(private readonly useCases: AuthUseCases) {}

  async login(request: NextRequest): Promise<Response> {
    const input = validate(loginSchema, await readBody(request));
    const session = await this.useCases.login.execute(input);
    writeSessionCookies(await cookies(), session);
    return Response.json(session, { headers: NO_STORE });
  }

  async refresh(request: NextRequest): Promise<Response> {
    const input = await readRefreshToken(request);
    const session = await this.useCases.refresh.execute(input);
    writeSessionCookies(await cookies(), session);
    return Response.json(session, { headers: NO_STORE });
  }

  async logout(request: NextRequest): Promise<Response> {
    // Las cookies se borran siempre: el navegador queda sin sesión aunque el token no sea válido.
    clearSessionCookies(await cookies());
    await this.useCases.logout.execute(await readRefreshToken(request));
    return new Response(null, { status: 204 });
  }
}

async function readBody(request: NextRequest): Promise<Record<string, unknown>> {
  const body = await request.json().catch(() => null);
  return body !== null && typeof body === "object" ? body : {};
}

/** El refresh token del body tiene prioridad; si no viene, el de la cookie. */
async function readRefreshToken(request: NextRequest): Promise<RefreshTokenInput> {
  const body = await readBody(request);
  return validate(refreshTokenSchema, {
    refreshToken: body.refreshToken ?? request.cookies.get(REFRESH_TOKEN_COOKIE)?.value,
  });
}
