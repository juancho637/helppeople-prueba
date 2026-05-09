import { Module } from '@nestjs/common';
import { ConfigurationModule, DatabaseModule, validateEnv } from '@repo/shared';

import { ConfigurationService, EnvironmentVariables } from './config';
import { SolicitudesModule } from './modules/solicitudes';

@Module({
  imports: [
    ConfigurationModule.forRoot({
      validate: validateEnv(EnvironmentVariables),
      load: [ConfigurationService.getInstance().getConfig],
    }),
    DatabaseModule,
    SolicitudesModule,
  ],
})
export class AppModule {}
