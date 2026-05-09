import { IsEnum, IsUUID } from 'class-validator';
import { SolicitudState } from './solicitud-state.enum';

export class UpdateSolicitudDto {
  @IsUUID()
  id!: string;

  @IsEnum(SolicitudState)
  estado!: SolicitudState;
}
