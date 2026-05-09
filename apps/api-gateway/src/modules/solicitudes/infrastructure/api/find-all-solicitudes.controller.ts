import { Controller, Get, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import {
  NatsRequest,
  SOLICITUD_PATTERNS,
  SolicitudResponse,
} from '@repo/contracts';
import { RequestId, sendToRpc } from '@repo/shared';
import { CORE_SERVICE } from '../../../../transport/core-client.module';

@Controller('solicitudes')
export class FindAllSolicitudesController {
  constructor(
    @Inject(CORE_SERVICE) private readonly core: ClientProxy,
  ) {}

  @Get()
  run(@RequestId() requestId: string): Promise<SolicitudResponse[]> {
    return sendToRpc<SolicitudResponse[], NatsRequest<Record<string, never>>>(
      this.core,
      SOLICITUD_PATTERNS.FIND_ALL,
      { data: {}, requestId },
    );
  }
}
