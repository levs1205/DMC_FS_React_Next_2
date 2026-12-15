"use client";

import { useState } from "react";
import { logout } from "../infrastructure/client/authApi";

interface LogoutButtonProps {
  /** Login al que vuelve el usuario (depende de su rol). */
  loginPath: string;
}

export function LogoutButton({ loginPath }: LogoutButtonProps) {
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    try {
      await logout();
    } catch {
      // Aunque falle (p. ej. la sesión ya había expirado), el servidor ya borró las cookies.
    } finally {
      // Navegación completa: descarta la caché del router con páginas de la sesión cerrada.
      window.location.replace(loginPath);
    }
  }

  return (
    <button type="button" className="boton boton--secundario boton--chico" disabled={loading} onClick={handleLogout}>
      {loading ? "Saliendo…" : "Cerrar sesión"}
    </button>
  );
}
