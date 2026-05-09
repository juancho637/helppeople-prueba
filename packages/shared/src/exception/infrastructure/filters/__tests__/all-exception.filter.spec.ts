import {
  ArgumentsHost,
  HttpStatus,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { AllExceptionFilter } from '../all-exception.filter';
import { LoggerService } from '../../../../logger/infrastructure';
import { createMockLogger } from '../../../../__test-mocks__';

describe('AllExceptionFilter', () => {
  let filter: AllExceptionFilter;
  let logger: jest.Mocked<LoggerService>;
  let mockResponse: {
    status: jest.Mock;
    json: jest.Mock;
  };
  let mockRequest: {
    headers: Record<string, string>;
    url: string;
    path: string;
    method: string;
  };
  let mockHost: ArgumentsHost;

  beforeEach(() => {
    logger = createMockLogger() as unknown as jest.Mocked<LoggerService>;
    filter = new AllExceptionFilter(logger);

    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    mockRequest = {
      headers: { 'x-request-id': 'test-request-123' },
      url: '/api/test',
      path: '/api/test',
      method: 'GET',
    };

    mockHost = {
      switchToHttp: jest.fn().mockReturnValue({
        getResponse: jest.fn().mockReturnValue(mockResponse),
        getRequest: jest.fn().mockReturnValue(mockRequest),
      }),
    } as unknown as ArgumentsHost;
  });

  describe('catch', () => {
    it('should respond with 500 status code', () => {
      const exception = new Error('Test error');

      filter.catch(exception, mockHost);

      expect(mockResponse.status).toHaveBeenCalledWith(
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    });

    it('should include error message in response', () => {
      const exception = new Error('Database connection failed');

      filter.catch(exception, mockHost);

      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Database connection failed',
        }),
      );
    });

    it('should include statusCode in response', () => {
      const exception = new Error('Test error');

      filter.catch(exception, mockHost);

      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        }),
      );
    });

    it('should include path in response', () => {
      const exception = new Error('Test error');

      filter.catch(exception, mockHost);

      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          path: '/api/test',
        }),
      );
    });

    it('should include timestamp in response', () => {
      const exception = new Error('Test error');

      filter.catch(exception, mockHost);

      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          timestamp: expect.any(String),
        }),
      );
    });

    it('should log error with context', () => {
      const exception = new Error('Test error');

      filter.catch(exception, mockHost);

      expect(logger.error).toHaveBeenCalledWith(
        expect.objectContaining({
          context: 'Unhandled Exception for /api/test',
        }),
      );
    });

    it('should include requestId in log message', () => {
      const exception = new Error('Test error');

      filter.catch(exception, mockHost);

      expect(logger.error).toHaveBeenCalledWith(
        expect.objectContaining({
          message: expect.stringContaining('test-request-123'),
        }),
      );
    });

    it('should handle exception without message', () => {
      const exception = new Error();

      filter.catch(exception, mockHost);

      expect(mockResponse.status).toHaveBeenCalledWith(
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
      expect(mockResponse.json).toHaveBeenCalled();
    });

    it('should handle missing x-request-id header', () => {
      mockRequest.headers = {};
      const exception = new Error('Test error');

      filter.catch(exception, mockHost);

      expect(mockResponse.json).toHaveBeenCalled();
      expect(logger.error).toHaveBeenCalled();
    });

    it('should preserve status code from HttpException (e.g. 401)', () => {
      const exception = new UnauthorizedException('Unauthorized');

      filter.catch(exception, mockHost);

      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.UNAUTHORIZED);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: HttpStatus.UNAUTHORIZED,
        }),
      );
    });

    it('should preserve status code from ForbiddenException (403)', () => {
      const exception = new ForbiddenException('Forbidden');

      filter.catch(exception, mockHost);

      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.FORBIDDEN);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: HttpStatus.FORBIDDEN,
        }),
      );
    });

    it('should log client errors (4xx) as warn instead of error', () => {
      const exception = new UnauthorizedException('Unauthorized');

      filter.catch(exception, mockHost);

      expect(logger.warn).toHaveBeenCalled();
      expect(logger.error).not.toHaveBeenCalled();
    });

    it('should include statusCode and path in log message', () => {
      const exception = new UnauthorizedException('Unauthorized');

      filter.catch(exception, mockHost);

      const logCall = logger.warn.mock.calls[0][0];
      const parsed = JSON.parse(logCall.message as string);

      expect(parsed).toEqual(
        expect.objectContaining({
          statusCode: HttpStatus.UNAUTHORIZED,
          path: '/api/test',
          requestId: 'test-request-123',
          message: 'Unauthorized',
        }),
      );
    });

    it('should log server errors (5xx / unknown) as error', () => {
      const exception = new Error('Something broke');

      filter.catch(exception, mockHost);

      expect(logger.error).toHaveBeenCalled();
      expect(logger.warn).not.toHaveBeenCalled();
    });
  });
});
