import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/features/auth/ui/LoginForm";

export const metadata: Metadata = {
  title: "Iniciar sesión",
};

export default function Login() {
  return (
    <section className="login">
      <header className="pagina__encabezado">
        <h1>Inicia sesión</h1>
        <p>Ingresa a tu intranet para reservar y ver tus estadías.</p>
      </header>

      <LoginForm portal="intranet" />

      <Link href="/" className="login__volver">
        ← Volver al inicio
      </Link>
    </section>
  );
}
