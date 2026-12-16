import type { Metadata } from "next";
import { LoginForm } from "@/features/auth/ui/LoginForm";

export const metadata: Metadata = {
  title: "Backoffice · Iniciar sesión",
  // Portal interno: no debe aparecer en buscadores.
  robots: { index: false, follow: false },
};

// Fuera del grupo (panel): su layout exige sesión de personal y causaría un bucle de redirecciones.
export default function BackofficeLogin() {
  return (
    <section className="login">
      <header className="pagina__encabezado">
        <span className="etiqueta">Uso exclusivo del personal</span>
        <h1>Backoffice</h1>
        <p>Inicia sesión con tu cuenta de personal interno.</p>
      </header>

      <LoginForm portal="backoffice" />
    </section>
  );
}
