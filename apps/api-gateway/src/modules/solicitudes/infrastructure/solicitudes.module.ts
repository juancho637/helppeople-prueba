import { Module } from '@nestjs/common';
import { CoreClientModule } from '../../../transport/core-client.module';
import {
  CreateSolicitudController,
  FindAllSolicitudesController,
  FindSolicitudController,
  UpdateSolicitudStateController,
} from './api';

@Module({
  imports: [CoreClientModule],
  controllers: [
    CreateSolicitudController,
    FindAllSolicitudesController,
    FindSolicitudController,
    UpdateSolicitudStateController,
  ],
})
export class SolicitudesModule {}
