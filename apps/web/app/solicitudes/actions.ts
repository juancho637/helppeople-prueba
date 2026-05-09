'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { SolicitudState } from '@repo/contracts';
import {
  ApiError,
  createSolicitud,
  updateSolicitudState,
} from '../../lib/api';

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export async function createSolicitudAction(
  formData: FormData,
): Promise<void> {
  const descripcion = String(formData.get('descripcion') ?? '');
  const created = await createSolicitud({ descripcion });
  revalidatePath('/solicitudes');
  redirect(`/solicitudes/${created.id}`);
}

export async function updateSolicitudStateAction(
  id: string,
  estado: SolicitudState,
): Promise<ActionResult<null>> {
  try {
    await updateSolicitudState(id, estado);
    revalidatePath('/solicitudes');
    revalidatePath(`/solicitudes/${id}`);
    return { ok: true, data: null };
  } catch (e) {
    const msg =
      e instanceof ApiError ? e.message : 'No se pudo actualizar el estado';
    return { ok: false, error: msg };
  }
}
