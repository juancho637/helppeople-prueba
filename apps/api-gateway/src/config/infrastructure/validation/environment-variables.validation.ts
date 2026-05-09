import { IsNumberString, IsOptional, IsString, IsUrl } from 'class-validator';

export class EnvironmentVariables {
  @IsOptional()
  @IsNumberString()
  PORT?: string;

  @IsOptional()
  @IsString()
  @IsUrl({ protocols: ['nats'], require_tld: false })
  NATS_URL?: string;
}
