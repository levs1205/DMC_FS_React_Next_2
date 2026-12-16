"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { Portal } from "../domain/value-objects/Portal";
import { login } from "../infrastructure/client/authApi";
import { PORTAL_ROUTES } from "./portalRoutes";

interface LoginFormProps {
  /** El servidor rechaza las cuentas cuyo rol no pertenece a este portal. */
  portal: Portal;
}

export function LoginForm({ portal }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await login({ email, password, portal });
      router.replace(PORTAL_ROUTES[portal].home);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocurrió un error inesperado");
      setLoading(false);
    }
  }

  return (
    <form className="formulario" onSubmit={handleSubmit}>
      {error && (
        <p role="alert" className="mensaje mensaje--error">
          {error}
        </p>
      )}

      <label className="campo">
        <span className="campo__etiqueta">Correo</span>
        <input
          className="campo__input"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </label>

      <label className="campo">
        <span className="campo__etiqueta">Contraseña</span>
        <input
          className="campo__input"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </label>

      <button className="boton boton--primario" type="submit" disabled={loading}>
        {loading ? "Ingresando…" : "Ingresar"}
      </button>
    </form>
  );
}
