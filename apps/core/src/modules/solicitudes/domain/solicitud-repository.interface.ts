import { SolicitudType } from './solicitud.type';
import { CreateSolicitudType } from './create-solicitud.type';
import { UpdateSolicitudStateType } from './update-solicitud-state.type';

export interface SolicitudRepositoryInterface {
  create(data: CreateSolicitudType): Promise<SolicitudType>;
  findAll(): Promise<SolicitudType[]>;
  findById(id: string): Promise<SolicitudType | null>;
  updateState(data: UpdateSolicitudStateType): Promise<SolicitudType | null>;
}
