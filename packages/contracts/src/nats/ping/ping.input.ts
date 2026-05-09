import { IsOptional, IsString, MaxLength } from 'class-validator';

export class PingInput {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  message?: string;
}
