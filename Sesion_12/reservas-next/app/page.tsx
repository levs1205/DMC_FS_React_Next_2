import Link from "next/link";

export default function Home() {
  return (
    <section className="inicio">
      <h1>Hotel Reservas</h1>
      <p className="inicio__lema">
        Habitaciones cómodas, tarifas claras y tu reserva lista en minutos.
      </p>

      <div className="inicio__acciones">
        <Link href="/login" className="boton boton--primario">
          Iniciar sesión
        </Link>
        <Link href="/intranet/reservas" className="boton boton--secundario">
          Reservar una habitación
        </Link>
      </div>

      <footer className="inicio__pie">
        ¿Eres parte del personal? <Link href="/backoffice/login">Accede al backoffice</Link>
      </footer>
    </section>
  );
}
