import { Controller, Inject } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import {
  CreateSolicitudDto,
  NatsRequest,
  SOLICITUD_PATTERNS,
  SolicitudResponse,
} from '@repo/contracts';
import { StoreSolicitudUseCase } from '../../application';
import { SolicitudProvidersEnum } from '../../domain';
import { SolicitudPresenter } from '../solicitud.presenter';

@Controller()
export class StoreSolicitudHandler {
  constructor(
    @Inject(SolicitudProvidersEnum.STORE_SOLICITUD_USE_CASE)
    private readonly storeSolicitudUseCase: StoreSolicitudUseCase,
  ) {}

  @MessagePattern(SOLICITUD_PATTERNS.CREATE)
  async handle(
    @Payload() payload: NatsRequest<CreateSolicitudDto>,
  ): Promise<SolicitudResponse> {
    const solicitud = await this.storeSolicitudUseCase.run(
      { descripcion: payload.data.descripcion },
      payload.requestId,
    );
    return SolicitudPresenter.toResponse(solicitud);
  }
}
