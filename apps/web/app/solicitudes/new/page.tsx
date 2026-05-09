import Link from 'next/link';
import { createSolicitudAction } from '../actions';
import styles from '../solicitudes.module.css';

export default function NewSolicitudPage() {
  return (
    <main className={styles.container}>
      <Link href="/solicitudes" className={styles.backLink}>
        ← Volver al listado
      </Link>
      <header className={styles.header}>
        <h1>Nueva solicitud</h1>
      </header>

      <form action={createSolicitudAction}>
        <div className={styles.formGroup}>
          <label htmlFor="descripcion">Descripción</label>
          <textarea
            id="descripcion"
            name="descripcion"
            required
            minLength={1}
            maxLength={2000}
            placeholder="Describe la solicitud…"
          />
        </div>
        <div className={styles.formActions}>
          <button type="submit" className={styles.btnPrimary}>
            Crear solicitud
          </button>
          <Link href="/solicitudes" className={styles.btnSecondary}>
            Cancelar
          </Link>
        </div>
      </form>
    </main>
  );
}
