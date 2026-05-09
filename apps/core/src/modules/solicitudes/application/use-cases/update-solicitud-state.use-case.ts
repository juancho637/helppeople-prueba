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
  UpdateSolicitudStateType,
} from '../../domain';

@Injectable()
export class UpdateSolicitudStateUseCase {
  private readonly context = UpdateSolicitudStateUseCase.name;

  constructor(
    @Inject(SolicitudProvidersEnum.SOLICITUD_REPOSITORY)
    private readonly solicitudRepository: SolicitudRepositoryInterface,
    @Inject(ExceptionProvidersEnum.EXCEPTION_SERVICE)
    private readonly exceptionService: ExceptionServiceInterface,
    @Inject(LoggerProvidersEnum.LOGGER_SERVICE)
    private readonly logger: LoggerServiceInterface,
  ) {}

  async run(
    data: UpdateSolicitudStateType,
    requestId: string,
  ): Promise<SolicitudType> {
    this.logger.log({
      message: `Start to update solicitud ${data.id} state to ${data.estado}`,
      context: this.context,
      requestId,
    });

    const updated = await this.solicitudRepository.updateState(data);

    if (!updated) {
      throw this.exceptionService.notFoundException({
        context: this.context,
        message: {
          codeError: SolicitudErrorsCodes.SOLICITUD_NOT_FOUND,
          message: `Solicitud ${data.id} no encontrada`,
        },
      });
    }

    this.logger.log({
      message: `End to update solicitud ${data.id} state to ${data.estado}`,
      context: this.context,
      requestId,
    });

    return updated;
  }
}
