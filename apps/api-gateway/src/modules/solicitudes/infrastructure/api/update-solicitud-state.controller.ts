import {
  Body,
  Controller,
  Inject,
  Param,
  ParseUUIDPipe,
  Put,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import {
  NatsRequest,
  SOLICITUD_PATTERNS,
  SolicitudResponse,
  UpdateSolicitudDto,
  UpdateSolicitudStateDto,
} from '@repo/contracts';
import { RequestId, sendToRpc } from '@repo/shared';
import { CORE_SERVICE } from '../../../../transport/core-client.module';

@Controller('solicitudes')
export class UpdateSolicitudStateController {
  constructor(
    @Inject(CORE_SERVICE) private readonly core: ClientProxy,
  ) {}

  @Put(':id/estado')
  run(
    @RequestId() requestId: string,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateSolicitudStateDto,
  ): Promise<SolicitudResponse> {
    return sendToRpc<SolicitudResponse, NatsRequest<UpdateSolicitudDto>>(
      this.core,
      SOLICITUD_PATTERNS.UPDATE_STATE,
      { data: { id, estado: dto.estado }, requestId },
    );
  }
}
