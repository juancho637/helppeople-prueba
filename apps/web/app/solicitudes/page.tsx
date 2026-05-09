import Link from 'next/link';
import { listSolicitudes } from '../../lib/api';
import styles from './solicitudes.module.css';

export default async function SolicitudesPage() {
  const solicitudes = await listSolicitudes();

  return (
    <main className={styles.container}>
      <header className={styles.header}>
        <h1>Solicitudes</h1>
        <Link href="/solicitudes/new" className={styles.btnPrimary}>
          + Nueva solicitud
        </Link>
      </header>

      {solicitudes.length === 0 ? (
        <p className={styles.empty}>
          No hay solicitudes todavía.{' '}
          <Link href="/solicitudes/new">Crea la primera</Link>.
        </p>
      ) : (
        <table className={styles.table}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Descripción</th>
              <th>Estado</th>
              <th>Fecha creación</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {solicitudes.map((s) => (
              <tr key={s.id}>
                <td className={styles.mono}>{s.id.slice(0, 8)}…</td>
                <td className={styles.descripcion}>{s.descripcion}</td>
                <td>
                  <span className={`${styles.badge} ${styles[`badge_${s.estado}`]}`}>
                    {s.estado}
                  </span>
                </td>
                <td>{new Date(s.fechaCreacion).toLocaleString()}</td>
                <td>
                  <Link href={`/solicitudes/${s.id}`}>Ver</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
