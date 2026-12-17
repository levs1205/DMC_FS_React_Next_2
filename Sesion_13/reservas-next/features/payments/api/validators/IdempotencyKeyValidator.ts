import Joi from "joi";

export interface IdempotencyKeyInput {
  idempotencyKey: string;
}

/**
 * Header Idempotency-Key: un UUID v4 que el cliente genera por intento de pago.
 * Se exige UUID porque también viaja a Mercado Pago (X-Idempotency-Key y external_reference).
 */
export const idempotencyKeySchema = Joi.object<IdempotencyKeyInput>({
  idempotencyKey: Joi.string()
    .guid({ version: "uuidv4" })
    .required()
    .label("El header Idempotency-Key")
    .messages({
      "any.required": "{#label} es obligatorio",
      "string.empty": "{#label} es obligatorio",
      "string.guid": "{#label} debe ser un UUID v4",
    }),
});
