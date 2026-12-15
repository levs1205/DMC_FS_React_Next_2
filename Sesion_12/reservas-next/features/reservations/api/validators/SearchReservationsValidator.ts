import Joi from "joi";
import { isoDate } from "@/shared/api/validation/rules";
import { RESERVATION_STATUSES } from "../../domain/value-objects/ReservationStatus";
import type { SearchReservationsInput } from "../../application/dto/BackofficeReservationDTO";

export const DEFAULT_PAGE_SIZE = 10;
export const MAX_PAGE_SIZE = 50;

// Los filtros llegan del query string: un campo vacío ("") cuenta como no enviado.
const text = (label: string, max: number) =>
  Joi.string()
    .trim()
    .max(max)
    .empty("")
    .label(label)
    .messages({
      "string.base": "{#label} debe ser un texto",
      "string.max": "{#label} no puede superar los {#limit} caracteres",
    });

const optionalDate = (label: string) => isoDate(label).optional().empty("");

const positiveInt = (label: string) =>
  Joi.number().integer().min(1).label(label).messages({
    "number.base": "{#label} debe ser un número",
    "number.integer": "{#label} debe ser un número entero",
    "number.min": "{#label} debe ser al menos {#limit}",
    "number.max": "{#label} no puede ser mayor a {#limit}",
  });

export const searchReservationsSchema = Joi.object<SearchReservationsInput>({
  guestName: text("El nombre", 100),
  guestEmail: text("El correo", 254),
  code: text("El código", 20),
  status: Joi.string()
    .valid(...RESERVATION_STATUSES)
    .empty("")
    .label("El estado")
    .messages({ "any.only": "{#label} debe ser uno de: {#valids}" }),
  checkInFrom: optionalDate("La fecha de check-in desde"),
  checkInTo: optionalDate("La fecha de check-in hasta"),
  page: positiveInt("La página").default(1),
  pageSize: positiveInt("El tamaño de página").max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
});
