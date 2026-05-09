import { Inject, Injectable } from '@nestjs/common';
import { LoggerProvidersEnum, LoggerServiceInterface } from '@repo/shared';
import {
  CreateSolicitudType,
  SolicitudProvidersEnum,
  SolicitudRepositoryInterface,
  SolicitudType,
} from '../../domain';

@Injectable()
export class StoreSolicitudUseCase {
  private readonly context = StoreSolicitudUseCase.name;

  constructor(
    @Inject(SolicitudProvidersEnum.SOLICITUD_REPOSITORY)
    private readonly solicitudRepository: SolicitudRepositoryInterface,
    @Inject(LoggerProvidersEnum.LOGGER_SERVICE)
    private readonly logger: LoggerServiceInterface,
  ) {}

  async run(
    data: CreateSolicitudType,
    requestId: string,
  ): Promise<SolicitudType> {
    this.logger.log({
      message: 'Start to store solicitud',
      context: this.context,
      requestId,
    });

    const solicitud = await this.solicitudRepository.create(data);

    this.logger.log({
      message: `End to store solicitud with id: ${solicitud.id}`,
      context: this.context,
      requestId,
    });

    return solicitud;
  }
}
