import { Controller, Inject } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import {
  NatsRequest,
  SOLICITUD_PATTERNS,
  SolicitudResponse,
  UpdateSolicitudDto,
} from '@repo/contracts';
import { UpdateSolicitudStateUseCase } from '../../application';
import { SolicitudProvidersEnum } from '../../domain';
import { SolicitudPresenter } from '../solicitud.presenter';

@Controller()
export class UpdateSolicitudStateHandler {
  constructor(
    @Inject(SolicitudProvidersEnum.UPDATE_SOLICITUD_STATE_USE_CASE)
    private readonly updateSolicitudStateUseCase: UpdateSolicitudStateUseCase,
  ) {}

  @MessagePattern(SOLICITUD_PATTERNS.UPDATE_STATE)
  async handle(
    @Payload() payload: NatsRequest<UpdateSolicitudDto>,
  ): Promise<SolicitudResponse> {
    const solicitud = await this.updateSolicitudStateUseCase.run(
      { id: payload.data.id, estado: payload.data.estado },
      payload.requestId,
    );
    return SolicitudPresenter.toResponse(solicitud);
  }
}
