import { ArgumentsHost, HttpStatus } from '@nestjs/common';
import { BaseCustomExceptionFilter } from '../base-custom-exception.filter';
import { BadRequestCustomException } from '../../custom-exceptions';
import { LoggerService } from '../../../../logger/infrastructure';
import { createMockLogger } from '../../../../__test-mocks__';

describe('BaseCustomExceptionFilter', () => {
  let filter: BaseCustomExceptionFilter;
  let logger: jest.Mocked<LoggerService>;
  let mockResponse: {
    status: jest.Mock;
    json: jest.Mock;
  };
  let mockRequest: {
    headers: Record<string, string>;
    url: string;
  };
  let mockHost: ArgumentsHost;

  beforeEach(() => {
    logger = createMockLogger() as unknown as jest.Mocked<LoggerService>;
    filter = new BaseCustomExceptionFilter(logger);

    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    mockRequest = {
      headers: { 'x-request-id': 'test-request-456' },
      url: '/api/users',
    };

    mockHost = {
      switchToHttp: jest.fn().mockReturnValue({
        getResponse: jest.fn().mockReturnValue(mockResponse),
        getRequest: jest.fn().mockReturnValue(mockRequest),
      }),
    } as unknown as ArgumentsHost;
  });

  describe('catch', () => {
    it('should respond with exception status code', () => {
      const exception = new BadRequestCustomException('TestContext', {
        message: 'Test error',
        codeError: 'TEST001',
      });

      filter.catch(exception, mockHost);

      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
    });

    it('should include codeError in response', () => {
      const exception = new BadRequestCustomException('TestContext', {
        message: 'Validation failed',
        codeError: 'VAL001',
      });

      filter.catch(exception, mockHost);

      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          codeError: 'VAL001',
        }),
      );
    });

    it('should include message in response', () => {
      const exception = new BadRequestCustomException('TestContext', {
        message: 'User not found',
        codeError: 'USR001',
      });

      filter.catch(exception, mockHost);

      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'User not found',
        }),
      );
    });

    it('should include statusCode in response', () => {
      const exception = new BadRequestCustomException('TestContext', {
        message: 'Test error',
        codeError: 'TEST001',
      });

      filter.catch(exception, mockHost);

      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: HttpStatus.BAD_REQUEST,
        }),
      );
    });

    it('should include path in response', () => {
      const exception = new BadRequestCustomException('TestContext', {
        message: 'Test error',
        codeError: 'TEST001',
      });

      filter.catch(exception, mockHost);

      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          path: '/api/users',
        }),
      );
    });

    it('should include timestamp in response', () => {
      const exception = new BadRequestCustomException('TestContext', {
        message: 'Test error',
        codeError: 'TEST001',
      });

      filter.catch(exception, mockHost);

      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          timestamp: expect.any(String),
        }),
      );
    });

    it('should log client errors (4xx) as warn with context from exception', () => {
      const exception = new BadRequestCustomException('UserService', {
        message: 'Test error',
        codeError: 'TEST001',
      });

      filter.catch(exception, mockHost);

      expect(logger.warn).toHaveBeenCalledWith(
        expect.objectContaining({
          context: 'UserService',
        }),
      );
      expect(logger.error).not.toHaveBeenCalled();
    });

    it('should include requestId in log message', () => {
      const exception = new BadRequestCustomException('TestContext', {
        message: 'Test error',
        codeError: 'TEST001',
      });

      filter.catch(exception, mockHost);

      expect(logger.warn).toHaveBeenCalledWith(
        expect.objectContaining({
          message: expect.stringContaining('test-request-456'),
        }),
      );
    });

    it('should handle object message', () => {
      const exception = new BadRequestCustomException('TestContext', {
        message: { field: 'email', error: 'invalid format' },
        codeError: 'VAL002',
      });

      filter.catch(exception, mockHost);

      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: { field: 'email', error: 'invalid format' },
        }),
      );
    });

    it('should handle missing x-request-id header', () => {
      mockRequest.headers = {};
      const exception = new BadRequestCustomException('TestContext', {
        message: 'Test error',
        codeError: 'TEST001',
      });

      filter.catch(exception, mockHost);

      expect(mockResponse.json).toHaveBeenCalled();
      expect(logger.warn).toHaveBeenCalled();
    });
  });
});
