import { IsEnum } from 'class-validator';
import { SolicitudState } from './solicitud-state.enum';

export class UpdateSolicitudStateDto {
  @IsEnum(SolicitudState)
  estado!: SolicitudState;
}
