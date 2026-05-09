import { HttpException, HttpStatus } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { catchError, firstValueFrom, throwError } from 'rxjs';

/**
 * Envía un mensaje a un microservicio NATS (vía ClientProxy.send) y mapea
 * cualquier error RPC a una HttpException equivalente para que la app HTTP
 * que lo consume responda con el status correcto (404, 409, 422, etc.)
 * en vez de 500 genérico.
 */
export function sendToRpc<TResponse, TPayload>(
  client: ClientProxy,
  pattern: object | string,
  payload: TPayload,
): Promise<TResponse> {
  return firstValueFrom(
    client.send<TResponse, TPayload>(pattern, payload).pipe(
      catchError((err: unknown) => throwError(() => mapRpcErrorToHttp(err))),
    ),
  );
}

function mapRpcErrorToHttp(err: unknown): HttpException {
  if (err instanceof HttpException) return err;

  if (err && typeof err === 'object') {
    const e = err as Record<string, unknown>;

    if (typeof e.status === 'number') {
      const body = (e.response ?? e) as object | string;
      return new HttpException(body, e.status);
    }

    if (typeof e.statusCode === 'number') {
      return new HttpException(e as object, e.statusCode);
    }
  }

  return new HttpException(
    typeof err === 'string' ? err : 'Internal microservice error',
    HttpStatus.INTERNAL_SERVER_ERROR,
  );
}
