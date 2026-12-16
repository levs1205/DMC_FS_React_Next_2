import Joi from "joi";
import type { LoginInput } from "../../application/dto/AuthDTO";
import { PORTALS } from "../../domain/value-objects/Portal";

export const loginSchema = Joi.object<LoginInput>({
  email: Joi.string()
    .trim()
    .lowercase()
    .email({ tlds: { allow: true } })
    .max(254)
    .required()
    .label("El correo")
    .messages({
      "any.required": "{#label} es obligatorio",
      "string.empty": "{#label} es obligatorio",
      "string.base": "{#label} debe ser un texto",
      "string.email": "{#label} no es válido",
      "string.max": "{#label} no puede superar los {#limit} caracteres",
    }),
  // Sin trim ni reglas de complejidad: en el login la contraseña se compara tal cual.
  // El máximo evita gastar CPU hasheando textos enormes.
  password: Joi.string().max(128).required().label("La contraseña").messages({
    "any.required": "{#label} es obligatoria",
    "string.empty": "{#label} es obligatoria",
    "string.base": "{#label} debe ser un texto",
    "string.max": "{#label} no puede superar los {#limit} caracteres",
  }),
  // Opcional: sin portal (clientes de API) entra cualquier rol, como hasta ahora.
  portal: Joi.string()
    .valid(...PORTALS)
    .label("El portal")
    .messages({ "any.only": "{#label} debe ser uno de: {#valids}" }),
});
