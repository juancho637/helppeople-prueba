import { SolicitudState } from './solicitud-state.enum';

export interface SolicitudResponse {
  id: string;
  fechaCreacion: string;
  estado: SolicitudState;
  descripcion: string;
}
