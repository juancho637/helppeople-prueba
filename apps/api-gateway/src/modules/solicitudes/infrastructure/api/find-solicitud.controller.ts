import { Controller, Get, Inject, Param, ParseUUIDPipe } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import {
  FindSolicitudDto,
  NatsRequest,
  SOLICITUD_PATTERNS,
  SolicitudResponse,
} from '@repo/contracts';
import { RequestId, sendToRpc } from '@repo/shared';
import { CORE_SERVICE } from '../../../../transport/core-client.module';

@Controller('solicitudes')
export class FindSolicitudController {
  constructor(
    @Inject(CORE_SERVICE) private readonly core: ClientProxy,
  ) {}

  @Get(':id')
  run(
    @RequestId() requestId: string,
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<SolicitudResponse> {
    return sendToRpc<SolicitudResponse, NatsRequest<FindSolicitudDto>>(
      this.core,
      SOLICITUD_PATTERNS.FIND_BY_ID,
      { data: { id }, requestId },
    );
  }
}
