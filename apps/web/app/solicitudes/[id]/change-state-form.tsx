'use client';

import { useState, useTransition } from 'react';
import { SolicitudState } from '@repo/contracts';
import { updateSolicitudStateAction } from '../actions';
import styles from '../solicitudes.module.css';

const ESTADOS: SolicitudState[] = [
  SolicitudState.PENDIENTE,
  SolicitudState.EN_PROCESO,
  SolicitudState.COMPLETADA,
  SolicitudState.RECHAZADA,
];

export function ChangeStateForm({
  id,
  estadoActual,
}: {
  id: string;
  estadoActual: SolicitudState;
}) {
  const [estado, setEstado] = useState<SolicitudState>(estadoActual);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await updateSolicitudStateAction(id, estado);
      if (!result.ok) setError(result.error);
    });
  };

  const sinCambios = estado === estadoActual;

  return (
    <form onSubmit={onSubmit} style={{ marginTop: 24 }}>
      <h2 style={{ fontSize: 18, marginBottom: 16 }}>Cambiar estado</h2>
      {error && <div className={styles.error}>{error}</div>}
      <div className={styles.formGroup}>
        <label htmlFor="estado">Nuevo estado</label>
        <select
          id="estado"
          value={estado}
          onChange={(e) => setEstado(e.target.value as SolicitudState)}
          disabled={pending}
        >
          {ESTADOS.map((e) => (
            <option key={e} value={e}>
              {e}
            </option>
          ))}
        </select>
      </div>
      <div className={styles.formActions}>
        <button
          type="submit"
          className={styles.btnPrimary}
          disabled={pending || sinCambios}
        >
          {pending ? 'Guardando…' : 'Aplicar'}
        </button>
      </div>
    </form>
  );
}
