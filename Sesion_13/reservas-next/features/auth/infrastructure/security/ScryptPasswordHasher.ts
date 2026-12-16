import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import type { PasswordHasher } from "../../application/ports/PasswordHasher";

// Formato guardado en users.password_hash: scrypt$<salt hex>$<hash hex>
const PREFIX = "scrypt";
const SALT_BYTES = 16;
const KEY_LENGTH = 64;

// Hash con el formato correcto que nunca coincide: se usa cuando el usuario no existe.
const DUMMY_HASH = `${PREFIX}$${"0".repeat(SALT_BYTES * 2)}$${"0".repeat(KEY_LENGTH * 2)}`;

/** scrypt de node:crypto en su versión asíncrona: no bloquea el event loop mientras calcula. */
function deriveKey(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, KEY_LENGTH, (error, key) => (error ? reject(error) : resolve(key)));
  });
}

export class ScryptPasswordHasher implements PasswordHasher {
  async hash(password: string): Promise<string> {
    const salt = randomBytes(SALT_BYTES).toString("hex");
    const key = await deriveKey(password, salt);
    return `${PREFIX}$${salt}$${key.toString("hex")}`;
  }

  async verify(password: string, hash: string | null): Promise<boolean> {
    const [prefix, salt, expectedHex] = (hash ?? DUMMY_HASH).split("$");
    if (prefix !== PREFIX || !salt || !expectedHex) return false;

    const expected = Buffer.from(expectedHex, "hex");
    const actual = await deriveKey(password, salt);
    const matches = actual.length === expected.length && timingSafeEqual(actual, expected);

    return hash !== null && matches;
  }
}
