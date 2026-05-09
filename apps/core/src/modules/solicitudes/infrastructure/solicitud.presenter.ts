import { SolicitudResponse } from '@repo/contracts';
import { SolicitudType } from '../domain';

export class SolicitudPresenter {
  static toResponse(solicitud: SolicitudType): SolicitudResponse {
    return {
      id: solicitud.id,
      fechaCreacion: solicitud.fechaCreacion.toISOString(),
      estado: solicitud.estado,
      descripcion: solicitud.descripcion,
    };
  }
}
