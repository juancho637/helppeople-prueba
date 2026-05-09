import { Request, Response } from 'express';
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
} from '@nestjs/common';
import { LoggerService } from '../../../logger/infrastructure';
import { LoggerProvidersEnum } from '../../../logger/domain';

@Injectable()
@Catch()
export class AllExceptionFilter implements ExceptionFilter {
  constructor(
    @Inject(LoggerProvidersEnum.LOGGER_SERVICE)
    private readonly logger: LoggerService,
  ) {}

  catch(exception: Error, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const requestId = request.headers['x-request-id'] as string;

    const isHttpException = exception instanceof HttpException;
    const status = isHttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;
    const message = exception.message;

    const isClientError = status >= 400 && status < 500;
    const context = isClientError
      ? `${request.method} ${request.path}`
      : `Unhandled Exception for ${request.path}`;

    const responseData = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      requestId,
      message,
    };

    const logMessage = {
      context,
      ...responseData,
    };

    if (isClientError) {
      this.logger.warn({
        context,
        message: JSON.stringify(logMessage),
      });
    } else {
      this.logger.error({
        context,
        message: JSON.stringify(logMessage),
      });
    }

    response.status(status).json(responseData);
  }
}
