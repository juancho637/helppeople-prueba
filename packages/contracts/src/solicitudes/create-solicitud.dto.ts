import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreateSolicitudDto {
  @IsString()
  @MinLength(1)
  @MaxLength(2000)
  descripcion!: string;
}
