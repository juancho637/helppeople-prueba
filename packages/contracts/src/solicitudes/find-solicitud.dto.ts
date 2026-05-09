import { IsUUID } from 'class-validator';

export class FindSolicitudDto {
  @IsUUID()
  id!: string;
}
