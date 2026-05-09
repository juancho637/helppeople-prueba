import { ArgumentsHost, BadRequestException, HttpStatus } from '@nestjs/common';
import { ValidationExceptionFilter } from '../validation-exception.filter';
import { LoggerService } from '../../../../logger/infrastructure';
import { createMockLogger } from '../../../../__test-mocks__';

describe('ValidationExceptionFilter', () => {
  let filter: ValidationExceptionFilter;
  let logger: jest.Mocked<LoggerService>;
  let mockResponse: {
    status: jest.Mock;
    json: jest.Mock;
  };
  let mockRequest: {
    headers: Record<string, string>;
    url: string;
    path: string;
  };
  let mockHost: ArgumentsHost;

  beforeEach(() => {
    logger = createMockLogger() as unknown as jest.Mocked<LoggerService>;
    filter = new ValidationExceptionFilter(logger);

    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    mockRequest = {
      headers: { 'x-request-id': 'test-request-789' },
      url: '/api/users',
      path: '/api/users',
    };

    mockHost = {
      switchToHttp: jest.fn().mockReturnValue({
        getResponse: jest.fn().mockReturnValue(mockResponse),
        getRequest: jest.fn().mockReturnValue(mockRequest),
      }),
    } as unknown as ArgumentsHost;
  });

  describe('catch', () => {
    describe('status code', () => {
      it('should respond with 422 for validation errors array', () => {
        const exception = new BadRequestException({
          message: ['email must be a valid email', 'name should not be empty'],
        });

        filter.catch(exception, mockHost);

        expect(mockResponse.status).toHaveBeenCalledWith(
          HttpStatus.UNPROCESSABLE_ENTITY,
        );
      });

      it('should use 422 status even with empty validation array', () => {
        const exception = new BadRequestException({ message: [] });

        filter.catch(exception, mockHost);

        expect(mockResponse.status).toHaveBeenCalledWith(
          HttpStatus.UNPROCESSABLE_ENTITY,
        );
      });
    });

    describe('error grouping', () => {
      it('should group errors by property name', () => {
        const exception = new BadRequestException({
          message: [
            'email must be a valid email',
            'email should not be empty',
            'name should not be empty',
          ],
        });

        filter.catch(exception, mockHost);

        expect(mockResponse.json).toHaveBeenCalledWith(
          expect.objectContaining({
            errors: expect.arrayContaining([
              expect.objectContaining({
                property: 'email',
                errors: expect.arrayContaining([
                  'email must be a valid email',
                  'email should not be empty',
                ]),
              }),
              expect.objectContaining({
                property: 'name',
                errors: ['name should not be empty'],
              }),
            ]),
          }),
        );
      });

      it('should handle "each" prefix in validation messages', () => {
        const exception = new BadRequestException({
          message: ['each value in items must be a number'],
        });

        filter.catch(exception, mockHost);

        expect(mockResponse.json).toHaveBeenCalledWith(
          expect.objectContaining({
            errors: expect.arrayContaining([
              expect.objectContaining({
                property: 'items',
              }),
            ]),
          }),
        );
      });

      it('should use "unknown" for messages without property', () => {
        const exception = new BadRequestException({
          message: ['   invalid format'],
        });

        filter.catch(exception, mockHost);

        expect(mockResponse.json).toHaveBeenCalledWith(
          expect.objectContaining({
            errors: expect.arrayContaining([
              expect.objectContaining({
                property: 'unknown',
              }),
            ]),
          }),
        );
      });
    });

    describe('response structure', () => {
      it('should include statusCode in response', () => {
        const exception = new BadRequestException({
          message: ['email is invalid'],
        });

        filter.catch(exception, mockHost);

        expect(mockResponse.json).toHaveBeenCalledWith(
          expect.objectContaining({
            statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
          }),
        );
      });

      it('should include timestamp in response', () => {
        const exception = new BadRequestException({
          message: ['email is invalid'],
        });

        filter.catch(exception, mockHost);

        expect(mockResponse.json).toHaveBeenCalledWith(
          expect.objectContaining({
            timestamp: expect.any(String),
          }),
        );
      });

      it('should include path in response', () => {
        const exception = new BadRequestException({
          message: ['email is invalid'],
        });

        filter.catch(exception, mockHost);

        expect(mockResponse.json).toHaveBeenCalledWith(
          expect.objectContaining({
            path: '/api/users',
          }),
        );
      });
    });

    describe('logging', () => {
      it('should log warn with context', () => {
        const exception = new BadRequestException({
          message: ['email is invalid'],
        });

        filter.catch(exception, mockHost);

        expect(logger.warn).toHaveBeenCalledWith(
          expect.objectContaining({
            context: 'ValidationException for /api/users',
          }),
        );
      });

      it('should include requestId in log message', () => {
        const exception = new BadRequestException({
          message: ['email is invalid'],
        });

        filter.catch(exception, mockHost);

        expect(logger.warn).toHaveBeenCalledWith(
          expect.objectContaining({
            message: expect.stringContaining('test-request-789'),
          }),
        );
      });
    });

    describe('edge cases', () => {
      it('should handle empty message array', () => {
        const exception = new BadRequestException({ message: [] });

        filter.catch(exception, mockHost);

        expect(mockResponse.json).toHaveBeenCalledWith(
          expect.objectContaining({
            errors: [],
          }),
        );
      });

      it('should handle array response directly', () => {
        const exception = new BadRequestException(['error1', 'error2']);

        filter.catch(exception, mockHost);

        expect(mockResponse.json).toHaveBeenCalled();
      });

      it('should handle missing x-request-id header', () => {
        mockRequest.headers = {};
        const exception = new BadRequestException({
          message: ['email is invalid'],
        });

        filter.catch(exception, mockHost);

        expect(mockResponse.json).toHaveBeenCalled();
        expect(logger.warn).toHaveBeenCalled();
      });

      it('should handle single validation error', () => {
        const exception = new BadRequestException({
          message: ['password must be at least 8 characters'],
        });

        filter.catch(exception, mockHost);

        expect(mockResponse.json).toHaveBeenCalledWith(
          expect.objectContaining({
            errors: [
              {
                property: 'password',
                errors: ['password must be at least 8 characters'],
              },
            ],
          }),
        );
      });
    });
  });
});
