"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  /** Mientras se procesa, no se puede cerrar ni confirmar dos veces. */
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Diálogo modal de confirmación sobre <dialog>: el navegador ya resuelve el foco,
 * el fondo inerte y la tecla Escape.
 */
export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  cancelLabel = "Volver",
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // `open` es el estado de React; showModal/close sincronizan el <dialog> con él.
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="dialogo"
      aria-labelledby={titleId}
      onCancel={(event) => {
        // Escape: el cierre lo decide React, no el navegador.
        event.preventDefault();
        if (!busy) onCancel();
      }}
    >
      <h2 id={titleId} className="dialogo__titulo">
        {title}
      </h2>
      <div className="dialogo__contenido">{children}</div>

      <div className="dialogo__acciones">
        <button type="button" className="boton boton--secundario" disabled={busy} onClick={onCancel}>
          {cancelLabel}
        </button>
        <button type="button" className="boton boton--peligro" disabled={busy} onClick={onConfirm}>
          {busy ? "Procesando…" : confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
