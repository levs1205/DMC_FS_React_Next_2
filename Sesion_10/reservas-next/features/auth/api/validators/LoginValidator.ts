import Joi from "joi";
import type { LoginInput } from "../../application/dto/AuthDTO";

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
});
