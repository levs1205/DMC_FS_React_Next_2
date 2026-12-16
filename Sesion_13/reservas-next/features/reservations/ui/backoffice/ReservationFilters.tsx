"use client";

import { useState, type FormEvent } from "react";
import {
  RESERVATION_STATUSES,
  STATUS_LABEL,
  isReservationStatus,
} from "../../domain/value-objects/ReservationStatus";
import type { ReservationSearchCriteria } from "../../domain/repositories/ReservationSearchRepository";

interface ReservationFiltersProps {
  loading: boolean;
  onSearch: (criteria: ReservationSearchCriteria) => void;
}

const EMPTY = { guestName: "", guestEmail: "", code: "", status: "", checkInFrom: "", checkInTo: "" };

type FormState = typeof EMPTY;

/** Los campos vacíos no filtran (el cliente HTTP no los envía). */
function toCriteria({ status, ...fields }: FormState): ReservationSearchCriteria {
  return { ...fields, status: isReservationStatus(status) ? status : undefined };
}

export function ReservationFilters({ loading, onSearch }: ReservationFiltersProps) {
  const [form, setForm] = useState<FormState>(EMPTY);

  const field = (name: keyof FormState) => ({
    value: form[name],
    onChange: (event: { target: { value: string } }) =>
      setForm((current) => ({ ...current, [name]: event.target.value })),
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearch(toCriteria(form));
  }

  function handleClear() {
    setForm(EMPTY);
    onSearch({});
  }

  return (
    <form className="filtros" onSubmit={handleSubmit} aria-label="Filtros de reservas">
      <label className="campo">
        <span className="campo__etiqueta">Nombre del huésped</span>
        <input className="campo__input" type="search" maxLength={100} {...field("guestName")} />
      </label>

      <label className="campo">
        <span className="campo__etiqueta">Correo (usuario)</span>
        <input className="campo__input" type="search" maxLength={254} {...field("guestEmail")} />
      </label>

      <label className="campo">
        <span className="campo__etiqueta">Código</span>
        <input className="campo__input" type="search" maxLength={20} placeholder="RES-…" {...field("code")} />
      </label>

      <label className="campo">
        <span className="campo__etiqueta">Estado</span>
        <select className="campo__input" {...field("status")}>
          <option value="">Todos</option>
          {RESERVATION_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABEL[status]}
            </option>
          ))}
        </select>
      </label>

      <label className="campo">
        <span className="campo__etiqueta">Check-in desde</span>
        <input className="campo__input" type="date" {...field("checkInFrom")} />
      </label>

      <label className="campo">
        <span className="campo__etiqueta">Check-in hasta</span>
        <input
          className="campo__input"
          type="date"
          min={form.checkInFrom || undefined}
          {...field("checkInTo")}
        />
      </label>

      <div className="filtros__acciones">
        <button type="button" className="boton boton--secundario" disabled={loading} onClick={handleClear}>
          Limpiar
        </button>
        <button type="submit" className="boton boton--primario" disabled={loading}>
          {loading ? "Buscando…" : "Buscar"}
        </button>
      </div>
    </form>
  );
}
