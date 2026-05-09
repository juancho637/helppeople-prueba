import { HttpException, HttpStatus } from '@nestjs/common';
import { ExceptionService } from '../exception.service';
import {
  BadRequestCustomException,
  ConflictCustomException,
  ForbiddenCustomException,
  InternalServerErrorCustomException,
  NotFoundCustomException,
  UnauthorizedCustomException,
} from '../custom-exceptions';

describe('ExceptionService', () => {
  let service: ExceptionService;

  const mockMessage = {
    message: 'Test error message',
    codeError: 'TEST001',
  };
  const mockContext = 'TestContext';

  beforeEach(() => {
    service = new ExceptionService();
  });

  describe('badRequestException', () => {
    it('should return BadRequestCustomException when no error provided', () => {
      const result = service.badRequestException({
        message: mockMessage,
        context: mockContext,
      });

      expect(result).toBeInstanceOf(BadRequestCustomException);
    });

    it('should return BadRequestCustomException when error is not HttpException', () => {
      const regularError = new Error('Regular error');

      const result = service.badRequestException({
        message: mockMessage,
        context: mockContext,
        error: regularError,
      });

      expect(result).toBeInstanceOf(BadRequestCustomException);
    });

    it('should return original HttpException when error is HttpException', () => {
      const httpException = new HttpException(
        'Http error',
        HttpStatus.CONFLICT,
      );

      const result = service.badRequestException({
        message: mockMessage,
        context: mockContext,
        error: httpException,
      });

      expect(result).toBe(httpException);
      expect(result).toBeInstanceOf(HttpException);
    });
  });

  describe('internalServerErrorException', () => {
    it('should return InternalServerErrorCustomException when no error provided', () => {
      const result = service.internalServerErrorException({
        message: mockMessage,
        context: mockContext,
        error: new Error('test'),
      });

      expect(result).toBeInstanceOf(InternalServerErrorCustomException);
    });

    it('should return InternalServerErrorCustomException with error message', () => {
      const error = new Error('Database connection failed');

      const result = service.internalServerErrorException({
        message: mockMessage,
        context: mockContext,
        error,
      });

      expect(result).toBeInstanceOf(InternalServerErrorCustomException);
    });

    it('should return original HttpException when error is HttpException', () => {
      const httpException = new HttpException(
        'Service unavailable',
        HttpStatus.SERVICE_UNAVAILABLE,
      );

      const result = service.internalServerErrorException({
        message: mockMessage,
        context: mockContext,
        error: httpException,
      });

      expect(result).toBe(httpException);
    });

    it('should handle AggregateError with multiple errors', () => {
      const aggregateError = new AggregateError(
        [new Error('Error 1'), new Error('Error 2')],
        'Multiple errors',
      );

      const result = service.internalServerErrorException({
        message: mockMessage,
        context: mockContext,
        error: aggregateError,
      });

      expect(result).toBeInstanceOf(InternalServerErrorCustomException);
    });
  });

  describe('forbiddenException', () => {
    it('should return ForbiddenCustomException when no error provided', () => {
      const result = service.forbiddenException({
        message: mockMessage,
        context: mockContext,
      });

      expect(result).toBeInstanceOf(ForbiddenCustomException);
    });

    it('should return ForbiddenCustomException when error is not HttpException', () => {
      const regularError = new Error('Access denied');

      const result = service.forbiddenException({
        message: mockMessage,
        context: mockContext,
        error: regularError,
      });

      expect(result).toBeInstanceOf(ForbiddenCustomException);
    });

    it('should return original HttpException when error is HttpException', () => {
      const httpException = new HttpException(
        'Forbidden',
        HttpStatus.FORBIDDEN,
      );

      const result = service.forbiddenException({
        message: mockMessage,
        context: mockContext,
        error: httpException,
      });

      expect(result).toBe(httpException);
    });
  });

  describe('notFoundException', () => {
    it('should return NotFoundCustomException when no error provided', () => {
      const result = service.notFoundException({
        message: mockMessage,
        context: mockContext,
      });

      expect(result).toBeInstanceOf(NotFoundCustomException);
    });

    it('should return NotFoundCustomException when error is not HttpException', () => {
      const regularError = new Error('Resource not found');

      const result = service.notFoundException({
        message: mockMessage,
        context: mockContext,
        error: regularError,
      });

      expect(result).toBeInstanceOf(NotFoundCustomException);
    });

    it('should return original HttpException when error is HttpException', () => {
      const httpException = new HttpException(
        'Not found',
        HttpStatus.NOT_FOUND,
      );

      const result = service.notFoundException({
        message: mockMessage,
        context: mockContext,
        error: httpException,
      });

      expect(result).toBe(httpException);
    });
  });

  describe('conflictException', () => {
    it('should return ConflictCustomException when no error provided', () => {
      const result = service.conflictException({
        message: mockMessage,
        context: mockContext,
      });

      expect(result).toBeInstanceOf(ConflictCustomException);
    });

    it('should return ConflictCustomException when error is not HttpException', () => {
      const regularError = new Error('Duplicate resource');

      const result = service.conflictException({
        message: mockMessage,
        context: mockContext,
        error: regularError,
      });

      expect(result).toBeInstanceOf(ConflictCustomException);
    });

    it('should return original HttpException when error is HttpException', () => {
      const httpException = new HttpException('Conflict', HttpStatus.CONFLICT);

      const result = service.conflictException({
        message: mockMessage,
        context: mockContext,
        error: httpException,
      });

      expect(result).toBe(httpException);
    });
  });

  describe('unauthorizedException', () => {
    it('should return UnauthorizedCustomException when no error provided', () => {
      const result = service.unauthorizedException({
        message: mockMessage,
        context: mockContext,
      });

      expect(result).toBeInstanceOf(UnauthorizedCustomException);
    });

    it('should return UnauthorizedCustomException when error is not HttpException', () => {
      const regularError = new Error('Invalid credentials');

      const result = service.unauthorizedException({
        message: mockMessage,
        context: mockContext,
        error: regularError,
      });

      expect(result).toBeInstanceOf(UnauthorizedCustomException);
    });

    it('should return original HttpException when error is HttpException', () => {
      const httpException = new HttpException(
        'Unauthorized',
        HttpStatus.UNAUTHORIZED,
      );

      const result = service.unauthorizedException({
        message: mockMessage,
        context: mockContext,
        error: httpException,
      });

      expect(result).toBe(httpException);
    });
  });

  describe('validateErrorType (via public methods)', () => {
    it('should pass through HttpException from any method', () => {
      const httpException = new HttpException('Test', HttpStatus.BAD_GATEWAY);

      const badRequestResult = service.badRequestException({
        message: mockMessage,
        context: mockContext,
        error: httpException,
      });

      const internalResult = service.internalServerErrorException({
        message: mockMessage,
        context: mockContext,
        error: httpException,
      });

      const forbiddenResult = service.forbiddenException({
        message: mockMessage,
        context: mockContext,
        error: httpException,
      });

      const notFoundResult = service.notFoundException({
        message: mockMessage,
        context: mockContext,
        error: httpException,
      });

      const conflictResult = service.conflictException({
        message: mockMessage,
        context: mockContext,
        error: httpException,
      });

      const unauthorizedResult = service.unauthorizedException({
        message: mockMessage,
        context: mockContext,
        error: httpException,
      });

      expect(badRequestResult).toBe(httpException);
      expect(internalResult).toBe(httpException);
      expect(forbiddenResult).toBe(httpException);
      expect(notFoundResult).toBe(httpException);
      expect(conflictResult).toBe(httpException);
      expect(unauthorizedResult).toBe(httpException);
    });
  });
});
