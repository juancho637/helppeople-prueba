import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import {
  ConfigurationModule,
  HttpExceptionFiltersModule,
  HttpLoggingModule,
  RequestIdMiddleware,
  validateEnv,
} from '@repo/shared';

import { ConfigurationService, EnvironmentVariables } from './config';
import { SolicitudesModule } from './modules/solicitudes';
import { CoreClientModule } from './transport/core-client.module';

@Module({
  imports: [
    ConfigurationModule.forRoot({
      validate: validateEnv(EnvironmentVariables),
      load: [ConfigurationService.getInstance().getConfig],
    }),
    HttpExceptionFiltersModule,
    HttpLoggingModule,
    CoreClientModule,
    SolicitudesModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
