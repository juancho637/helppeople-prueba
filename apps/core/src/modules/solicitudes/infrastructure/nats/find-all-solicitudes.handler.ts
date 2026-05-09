import { Controller, Inject } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import {
  NatsRequest,
  SOLICITUD_PATTERNS,
  SolicitudResponse,
} from '@repo/contracts';
import { FindAllSolicitudesUseCase } from '../../application';
import { SolicitudProvidersEnum } from '../../domain';
import { SolicitudPresenter } from '../solicitud.presenter';

@Controller()
export class FindAllSolicitudesHandler {
  constructor(
    @Inject(SolicitudProvidersEnum.FIND_ALL_SOLICITUDES_USE_CASE)
    private readonly findAllSolicitudesUseCase: FindAllSolicitudesUseCase,
  ) {}

  @MessagePattern(SOLICITUD_PATTERNS.FIND_ALL)
  async handle(
    @Payload() payload: NatsRequest<Record<string, never>>,
  ): Promise<SolicitudResponse[]> {
    const solicitudes = await this.findAllSolicitudesUseCase.run(
      payload.requestId,
    );
    return solicitudes.map((s) => SolicitudPresenter.toResponse(s));
  }
}
