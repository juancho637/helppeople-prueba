import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExceptionModule, LoggerModule } from '@repo/shared';
import {
  FindAllSolicitudesUseCase,
  FindSolicitudUseCase,
  StoreSolicitudUseCase,
  UpdateSolicitudStateUseCase,
} from '../application';
import { SolicitudProvidersEnum } from '../domain';
import {
  FindAllSolicitudesHandler,
  FindSolicitudHandler,
  StoreSolicitudHandler,
  UpdateSolicitudStateHandler,
} from './nats';
import { SolicitudEntity, SolicitudTypeOrmRepository } from './persistence';

@Module({
  imports: [
    TypeOrmModule.forFeature([SolicitudEntity]),
    LoggerModule,
    ExceptionModule,
  ],
  controllers: [
    StoreSolicitudHandler,
    FindAllSolicitudesHandler,
    FindSolicitudHandler,
    UpdateSolicitudStateHandler,
  ],
  providers: [
    {
      provide: SolicitudProvidersEnum.SOLICITUD_REPOSITORY,
      useClass: SolicitudTypeOrmRepository,
    },
    {
      provide: SolicitudProvidersEnum.STORE_SOLICITUD_USE_CASE,
      useClass: StoreSolicitudUseCase,
    },
    {
      provide: SolicitudProvidersEnum.FIND_ALL_SOLICITUDES_USE_CASE,
      useClass: FindAllSolicitudesUseCase,
    },
    {
      provide: SolicitudProvidersEnum.FIND_SOLICITUD_USE_CASE,
      useClass: FindSolicitudUseCase,
    },
    {
      provide: SolicitudProvidersEnum.UPDATE_SOLICITUD_STATE_USE_CASE,
      useClass: UpdateSolicitudStateUseCase,
    },
  ],
})
export class SolicitudesModule {}
