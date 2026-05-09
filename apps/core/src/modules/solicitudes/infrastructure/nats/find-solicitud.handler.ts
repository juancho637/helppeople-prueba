import { Controller, Inject } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import {
  FindSolicitudDto,
  NatsRequest,
  SOLICITUD_PATTERNS,
  SolicitudResponse,
} from '@repo/contracts';
import { FindSolicitudUseCase } from '../../application';
import { SolicitudProvidersEnum } from '../../domain';
import { SolicitudPresenter } from '../solicitud.presenter';

@Controller()
export class FindSolicitudHandler {
  constructor(
    @Inject(SolicitudProvidersEnum.FIND_SOLICITUD_USE_CASE)
    private readonly findSolicitudUseCase: FindSolicitudUseCase,
  ) {}

  @MessagePattern(SOLICITUD_PATTERNS.FIND_BY_ID)
  async handle(
    @Payload() payload: NatsRequest<FindSolicitudDto>,
  ): Promise<SolicitudResponse> {
    const solicitud = await this.findSolicitudUseCase.run(
      payload.data.id,
      payload.requestId,
    );
    return SolicitudPresenter.toResponse(solicitud);
  }
}
