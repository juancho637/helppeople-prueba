import { SolicitudState } from '@repo/contracts';

export type SolicitudType = {
  id: string;
  fechaCreacion: Date;
  estado: SolicitudState;
  descripcion: string;
};
