/** Configuración de tokens. Los tiempos de vida son decisiones de seguridad, no de entorno. */
export const ACCESS_TOKEN_TTL_SECONDS = 5 * 60; // 5 minutos
export const REFRESH_TOKEN_TTL_SECONDS = 24 * 60 * 60; // 1 dia
export const TOKEN_ISSUER = "reservas-next";
export const TOKEN_AUDIENCE = "reservas-next:api";

// HS256 necesita una clave de al menos 256 bits.
const MIN_SECRET_BYTES = 32;

let accessTokenSecret: Uint8Array | undefined;

/**
 * Clave para firmar los access tokens (variable JWT_ACCESS_SECRET).
 * Se lee al primer uso y no al importar, así `next build` no exige la variable.
 * Si falta o es débil, falla en vez de firmar con una clave insegura.
 */
export function getAccessTokenSecret(): Uint8Array {
  if (accessTokenSecret) return accessTokenSecret;

  const secret = process.env.JWT_ACCESS_SECRET ?? "";
  if (Buffer.byteLength(secret, "utf8") < MIN_SECRET_BYTES) {
    throw new Error(`JWT_ACCESS_SECRET no está definida o tiene menos de ${MIN_SECRET_BYTES} bytes`);
  }

  accessTokenSecret = new TextEncoder().encode(secret);
  return accessTokenSecret;
}
