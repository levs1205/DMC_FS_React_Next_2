import { SignJWT, errors, jwtVerify, type JWTPayload } from "jose";
import { isUserRole } from "../../domain/value-objects/UserRole";
import type {
  AccessTokenClaims,
  AccessTokenService,
  SignedAccessToken,
} from "../../application/ports/AccessTokenService";

// El algoritmo se fija al verificar: evita ataques de confusión de algoritmo (p. ej. alg "none").
const ALGORITHM = "HS256";

interface JoseAccessTokenOptions {
  /** Función y no valor: la clave se lee al primer uso (ver authConfig). */
  secret: () => Uint8Array;
  ttlSeconds: number;
  issuer: string;
  audience: string;
}

/** Access token JWT firmado con HS256. Claims: sub (id), sid (sesión), email, role. */
export class JoseAccessTokenService implements AccessTokenService {
  constructor(private readonly options: JoseAccessTokenOptions) {}

  async sign(claims: AccessTokenClaims): Promise<SignedAccessToken> {
    const { secret, ttlSeconds, issuer, audience } = this.options;
    const issuedAt = Math.floor(Date.now() / 1000);
    const expiresAt = issuedAt + ttlSeconds;

    const token = await new SignJWT({ sid: claims.sessionId, email: claims.email, role: claims.role })
      .setProtectedHeader({ alg: ALGORITHM, typ: "JWT" })
      .setSubject(claims.id)
      .setIssuer(issuer)
      .setAudience(audience)
      .setIssuedAt(issuedAt)
      .setExpirationTime(expiresAt)
      .sign(secret());

    return { token, expiresAt: new Date(expiresAt * 1000) };
  }

  async verify(token: string): Promise<AccessTokenClaims | null> {
    const { secret, issuer, audience } = this.options;

    try {
      const { payload } = await jwtVerify(token, secret(), {
        algorithms: [ALGORITHM],
        issuer,
        audience,
        requiredClaims: ["sub", "sid", "exp", "iat"],
      });
      return toClaims(payload);
    } catch (error) {
      // Token inválido, alterado o expirado → no autenticado. Cualquier otro error sí debe propagarse.
      if (error instanceof errors.JOSEError) return null;
      throw error;
    }
  }
}

function toClaims({ sub, sid, email, role }: JWTPayload): AccessTokenClaims | null {
  if (!sub || typeof sid !== "string" || typeof email !== "string" || !isUserRole(role)) return null;
  return { id: sub, sessionId: sid, email, role };
}
