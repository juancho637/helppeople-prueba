import { Body, Controller, Inject, Post } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import {
  CreateSolicitudDto,
  NatsRequest,
  SOLICITUD_PATTERNS,
  SolicitudResponse,
} from '@repo/contracts';
import { RequestId, sendToRpc } from '@repo/shared';
import { CORE_SERVICE } from '../../../../transport/core-client.module';

@Controller('solicitudes')
export class CreateSolicitudController {
  constructor(
    @Inject(CORE_SERVICE) private readonly core: ClientProxy,
  ) {}

  @Post()
  run(
    @RequestId() requestId: string,
    @Body() dto: CreateSolicitudDto,
  ): Promise<SolicitudResponse> {
    return sendToRpc<SolicitudResponse, NatsRequest<CreateSolicitudDto>>(
      this.core,
      SOLICITUD_PATTERNS.CREATE,
      { data: dto, requestId },
    );
  }
}
