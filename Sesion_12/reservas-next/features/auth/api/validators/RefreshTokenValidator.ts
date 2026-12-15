import Joi from "joi";
import type { RefreshTokenInput } from "../../application/dto/AuthDTO";

/** Body de /refresh y /logout. El token es base64url (ver CryptoRefreshTokenGenerator). */
export const refreshTokenSchema = Joi.object<RefreshTokenInput>({
  refreshToken: Joi.string()
    .max(128)
    .pattern(/^[A-Za-z0-9_-]+$/)
    .required()
    .label("El refresh token")
    .messages({
      "any.required": "{#label} es obligatorio",
      "string.empty": "{#label} es obligatorio",
      "string.base": "{#label} debe ser un texto",
      "string.max": "{#label} no es válido",
      "string.pattern.base": "{#label} no es válido",
    }),
});
