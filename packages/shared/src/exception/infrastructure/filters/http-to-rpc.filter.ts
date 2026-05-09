import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Observable, throwError } from 'rxjs';

/**
 * Filter para microservicios (NATS, etc.) que serializa cualquier excepción
 * preservando su `status` y `response` originales para que el cliente HTTP
 * que los consuma pueda mapear a HttpException equivalente (ver sendToRpc).
 */
@Catch()
export class HttpToRpcExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, _host: ArgumentsHost): Observable<never> {
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const raw = exception.getResponse();
      const response =
        typeof raw === 'string'
          ? { message: raw }
          : (raw as Record<string, unknown>);

      return throwError(() => ({
        status,
        response,
        message:
          typeof response.message === 'string' ? response.message : undefined,
      }));
    }

    const message =
      exception instanceof Error
        ? exception.message
        : 'Internal microservice error';

    return throwError(() => ({
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      response: { message },
      message,
    }));
  }
}
