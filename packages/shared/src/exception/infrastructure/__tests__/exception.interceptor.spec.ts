import {
  ExecutionContext,
  CallHandler,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { of, throwError } from 'rxjs';
import { ExceptionInterceptor } from '../interceptors/exception.interceptor';
import {
  BaseCustomException,
  BadRequestCustomException,
  InternalServerErrorCustomException,
} from '../custom-exceptions';

describe('ExceptionInterceptor', () => {
  let interceptor: ExceptionInterceptor;
  let mockExecutionContext: ExecutionContext;
  let mockCallHandler: CallHandler;

  const mockClassName = 'TestController';

  beforeEach(() => {
    interceptor = new ExceptionInterceptor();

    mockExecutionContext = {
      getClass: () => ({ name: mockClassName }),
    } as unknown as ExecutionContext;
  });

  it('should pass through successful responses without modification', (done) => {
    const responseData = { id: 1, name: 'test' };
    mockCallHandler = { handle: () => of(responseData) };

    interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
      next: (value) => {
        expect(value).toEqual(responseData);
        done();
      },
    });
  });

  it('should pass through BaseCustomException (HttpException subclass) without modification', (done) => {
    const customException = new InternalServerErrorCustomException(
      'TestContext',
      { codeError: 'TEST001', message: 'Test error' },
      'stack trace',
    );
    mockCallHandler = { handle: () => throwError(() => customException) };

    interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
      error: (error) => {
        expect(error).toBe(customException);
        expect(error).toBeInstanceOf(BaseCustomException);
        done();
      },
    });
  });

  it('should pass through BadRequestCustomException without modification', (done) => {
    const badRequestException = new BadRequestCustomException('TestContext', {
      codeError: 'TEST002',
      message: 'Bad request',
    });
    mockCallHandler = { handle: () => throwError(() => badRequestException) };

    interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
      error: (error) => {
        expect(error).toBe(badRequestException);
        expect(error).toBeInstanceOf(BaseCustomException);
        done();
      },
    });
  });

  it('should pass through NestJS BadRequestException (ValidationPipe) without modification', (done) => {
    const validationError = new BadRequestException({
      message: ['origin_city_id must be a number'],
    });
    mockCallHandler = { handle: () => throwError(() => validationError) };

    interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
      error: (error) => {
        expect(error).toBe(validationError);
        expect(error).toBeInstanceOf(BadRequestException);
        done();
      },
    });
  });

  it('should pass through NestJS UnauthorizedException without modification', (done) => {
    const unauthorizedError = new UnauthorizedException('Unauthorized');
    mockCallHandler = { handle: () => throwError(() => unauthorizedError) };

    interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
      error: (error) => {
        expect(error).toBe(unauthorizedError);
        expect(error).toBeInstanceOf(UnauthorizedException);
        done();
      },
    });
  });

  it('should wrap non-HttpException errors in InternalServerErrorCustomException', (done) => {
    const unexpectedError = new TypeError('Cannot read property of undefined');
    mockCallHandler = { handle: () => throwError(() => unexpectedError) };

    interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
      error: (error) => {
        expect(error).toBeInstanceOf(InternalServerErrorCustomException);
        expect(error.context).toBe(mockClassName);
        const response = error.getResponse();
        expect(response.codeError).toBe('UNHANDLED');
        expect(response.message).toContain('An unexpected error occurred');
        expect(response.serverMessage).toBe(
          'Unhandled error in TestController: Cannot read property of undefined',
        );
        done();
      },
    });
  });

  it('should include the original error message in the stack', (done) => {
    const unexpectedError = new Error('Database connection lost');
    mockCallHandler = { handle: () => throwError(() => unexpectedError) };

    interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
      error: (error) => {
        expect(error).toBeInstanceOf(InternalServerErrorCustomException);
        expect(error.stackString).toBe('Database connection lost');
        done();
      },
    });
  });

  it('should handle errors without a message gracefully', (done) => {
    const unexpectedError = { notAnError: true };
    mockCallHandler = { handle: () => throwError(() => unexpectedError) };

    interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
      error: (error) => {
        expect(error).toBeInstanceOf(InternalServerErrorCustomException);
        expect(error.stackString).toBe('Unknown error');
        const response = error.getResponse();
        expect(response.serverMessage).toBe(
          'Unhandled error in TestController: Unknown error',
        );
        done();
      },
    });
  });

  it('should use correct class name from execution context', (done) => {
    const customContext = {
      getClass: () => ({ name: 'ShipmentController' }),
    } as unknown as ExecutionContext;

    const unexpectedError = new Error('unexpected');
    mockCallHandler = { handle: () => throwError(() => unexpectedError) };

    interceptor.intercept(customContext, mockCallHandler).subscribe({
      error: (error) => {
        expect(error.context).toBe('ShipmentController');
        const response = error.getResponse();
        expect(response.message).toContain('An unexpected error occurred');
        expect(response.serverMessage).toBe(
          'Unhandled error in ShipmentController: unexpected',
        );
        done();
      },
    });
  });
});
