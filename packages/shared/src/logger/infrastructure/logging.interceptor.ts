import {
  CallHandler,
  ExecutionContext,
  Inject,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Request } from 'express';
import { Observable, tap } from 'rxjs';
import { LoggerProvidersEnum, LoggerServiceInterface } from '../domain';

/**
 * Interceptor global para apps HTTP. Loguea "Start ..." al entrar a un
 * controller y "End ..." al salir, incluyendo requestId, método, path
 * y duración. Para contextos no-HTTP (microservicios) no hace nada.
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(
    @Inject(LoggerProvidersEnum.LOGGER_SERVICE)
    private readonly logger: LoggerServiceInterface,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest<Request>();
    const requestId =
      typeof request.headers['x-request-id'] === 'string'
        ? request.headers['x-request-id']
        : '';
    const method = request.method;
    const path = request.originalUrl ?? request.url ?? '';
    const handler = context.getClass().name;
    const start = Date.now();

    this.logger.log({
      message: `Start ${method} ${path}`,
      context: handler,
      requestId,
    });

    return next.handle().pipe(
      tap({
        next: () => {
          this.logger.log({
            message: `End ${method} ${path} (${Date.now() - start}ms)`,
            context: handler,
            requestId,
          });
        },
        error: (err: unknown) => {
          const msg = err instanceof Error ? err.message : String(err);
          this.logger.error({
            message: `Failed ${method} ${path} (${
              Date.now() - start
            }ms): ${msg}`,
            context: handler,
            requestId,
          });
        },
      }),
    );
  }
}
