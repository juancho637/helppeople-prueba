import { Inject, Injectable } from '@nestjs/common';
import { LoggerProvidersEnum, LoggerServiceInterface } from '@repo/shared';
import {
  SolicitudProvidersEnum,
  SolicitudRepositoryInterface,
  SolicitudType,
} from '../../domain';

@Injectable()
export class FindAllSolicitudesUseCase {
  private readonly context = FindAllSolicitudesUseCase.name;

  constructor(
    @Inject(SolicitudProvidersEnum.SOLICITUD_REPOSITORY)
    private readonly solicitudRepository: SolicitudRepositoryInterface,
    @Inject(LoggerProvidersEnum.LOGGER_SERVICE)
    private readonly logger: LoggerServiceInterface,
  ) {}

  async run(requestId: string): Promise<SolicitudType[]> {
    this.logger.log({
      message: 'Start to find all solicitudes',
      context: this.context,
      requestId,
    });

    const solicitudes = await this.solicitudRepository.findAll();

    this.logger.log({
      message: `End to find all solicitudes (count: ${solicitudes.length})`,
      context: this.context,
      requestId,
    });

    return solicitudes;
  }
}
