import {
  CallHandler,
  ExecutionContext,
  HttpException,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, catchError } from 'rxjs';
import { InternalServerErrorCustomException } from '../custom-exceptions';

@Injectable()
export class ExceptionInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(
      catchError((error) => {
        if (error instanceof HttpException) {
          throw error;
        }

        const className = context.getClass().name;
        const originalMessage =
          error instanceof Error ? error.message : 'Unknown error';

        throw new InternalServerErrorCustomException(
          className,
          {
            codeError: 'UNHANDLED',
            message:
              'An unexpected error occurred while processing your request. ' +
              'If the issue persists, please contact support with the request path and timestamp.',
            serverMessage: `Unhandled error in ${className}: ${originalMessage}`,
          },
          originalMessage,
        );
      }),
    );
  }
}
