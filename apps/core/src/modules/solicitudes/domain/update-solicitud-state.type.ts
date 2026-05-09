import { SolicitudState } from '@repo/contracts';

export type UpdateSolicitudStateType = {
  id: string;
  estado: SolicitudState;
};
