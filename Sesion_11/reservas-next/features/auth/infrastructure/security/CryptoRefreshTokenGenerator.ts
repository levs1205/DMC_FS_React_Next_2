import { createHash, randomBytes } from "node:crypto";
import type { RefreshTokenGenerator } from "../../application/ports/RefreshTokenGenerator";

// 256 bits de aleatoriedad: imposible de adivinar por fuerza bruta.
const TOKEN_BYTES = 32;

/**
 * El token es aleatorio (no un JWT): su validez la decide la BD, así que no necesita firma.
 * Se guarda su SHA-256: si se filtra la tabla, los hashes no sirven como tokens.
 * Al tener alta entropía no hace falta un hash lento (scrypt/bcrypt) como en las contraseñas.
 */
export class CryptoRefreshTokenGenerator implements RefreshTokenGenerator {
  generate(): string {
    return randomBytes(TOKEN_BYTES).toString("base64url");
  }

  hash(token: string): string {
    return createHash("sha256").update(token).digest("hex");
  }
}
