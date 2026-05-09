import { Inject, Injectable } from '@nestjs/common';
import {
  ExceptionProvidersEnum,
  ExceptionServiceInterface,
  LoggerProvidersEnum,
  LoggerServiceInterface,
} from '@repo/shared';
import {
  SolicitudErrorsCodes,
  SolicitudProvidersEnum,
  SolicitudRepositoryInterface,
  SolicitudType,
} from '../../domain';

@Injectable()
export class FindSolicitudUseCase {
  private readonly context = FindSolicitudUseCase.name;

  constructor(
    @Inject(SolicitudProvidersEnum.SOLICITUD_REPOSITORY)
    private readonly solicitudRepository: SolicitudRepositoryInterface,
    @Inject(ExceptionProvidersEnum.EXCEPTION_SERVICE)
    private readonly exceptionService: ExceptionServiceInterface,
    @Inject(LoggerProvidersEnum.LOGGER_SERVICE)
    private readonly logger: LoggerServiceInterface,
  ) {}

  async run(id: string, requestId: string): Promise<SolicitudType> {
    this.logger.log({
      message: `Start to find solicitud by id: ${id}`,
      context: this.context,
      requestId,
    });

    const solicitud = await this.solicitudRepository.findById(id);

    if (!solicitud) {
      throw this.exceptionService.notFoundException({
        context: this.context,
        message: {
          codeError: SolicitudErrorsCodes.SOLICITUD_NOT_FOUND,
          message: `Solicitud ${id} no encontrada`,
        },
      });
    }

    this.logger.log({
      message: `End to find solicitud by id: ${id}`,
      context: this.context,
      requestId,
    });

    return solicitud;
  }
}
