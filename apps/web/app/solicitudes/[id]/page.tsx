import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ApiError, getSolicitud } from '../../../lib/api';
import { ChangeStateForm } from './change-state-form';
import styles from '../solicitudes.module.css';

export default async function SolicitudDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let solicitud;
  try {
    solicitud = await getSolicitud(id);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  }

  return (
    <main className={styles.container}>
      <Link href="/solicitudes" className={styles.backLink}>
        ← Volver al listado
      </Link>
      <header className={styles.header}>
        <h1>Solicitud</h1>
      </header>

      <dl className={styles.detail}>
        <dt>ID</dt>
        <dd className={styles.mono}>{solicitud.id}</dd>

        <dt>Estado</dt>
        <dd>
          <span
            className={`${styles.badge} ${styles[`badge_${solicitud.estado}`]}`}
          >
            {solicitud.estado}
          </span>
        </dd>

        <dt>Fecha creación</dt>
        <dd>{new Date(solicitud.fechaCreacion).toLocaleString()}</dd>

        <dt>Descripción</dt>
        <dd>{solicitud.descripcion}</dd>
      </dl>

      <ChangeStateForm id={solicitud.id} estadoActual={solicitud.estado} />
    </main>
  );
}
