import { HttpException, Injectable } from '@nestjs/common';
import {
  ExceptionServiceInterface,
  FormatExceptionMessageInterface,
} from '../domain';
import {
  BadRequestCustomException,
  ConflictCustomException,
  ForbiddenCustomException,
  InternalServerErrorCustomException,
  NotFoundCustomException,
  UnauthorizedCustomException,
} from './custom-exceptions';

@Injectable()
export class ExceptionService implements ExceptionServiceInterface {
  badRequestException({
    message,
    context,
    error,
  }: FormatExceptionMessageInterface): Error {
    return (
      this.validateErrorType(error) ??
      new BadRequestCustomException(context, message)
    );
  }

  internalServerErrorException({
    message,
    context,
    error,
  }: FormatExceptionMessageInterface): Error {
    if (error instanceof AggregateError) {
      return new InternalServerErrorCustomException(
        context,
        message,
        error.errors.map((e: Error) => e.message).join(', '),
      );
    }

    return (
      this.validateErrorType(error) ??
      new InternalServerErrorCustomException(
        context,
        message,
        error?.message ?? '',
      )
    );
  }

  forbiddenException({
    message,
    context,
    error,
  }: FormatExceptionMessageInterface): Error {
    return (
      this.validateErrorType(error) ??
      new ForbiddenCustomException(context, message)
    );
  }

  notFoundException({
    message,
    context,
    error,
  }: FormatExceptionMessageInterface): Error {
    return (
      this.validateErrorType(error) ??
      new NotFoundCustomException(context, message)
    );
  }

  conflictException({
    message,
    context,
    error,
  }: FormatExceptionMessageInterface): Error {
    return (
      this.validateErrorType(error) ??
      new ConflictCustomException(context, message)
    );
  }

  unauthorizedException({
    message,
    context,
    error,
  }: FormatExceptionMessageInterface): Error {
    return (
      this.validateErrorType(error) ??
      new UnauthorizedCustomException(context, message)
    );
  }

  private validateErrorType(error?: Error): HttpException | undefined {
    return error instanceof HttpException ? error : undefined;
  }
}
