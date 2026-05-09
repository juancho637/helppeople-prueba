import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { LoggerModule } from '../../logger/infrastructure';
import {
  AllExceptionFilter,
  BaseCustomExceptionFilter,
  ValidationExceptionFilter,
} from './filters';

@Module({
  imports: [LoggerModule],
  providers: [
    {
      provide: APP_FILTER,
      useClass: AllExceptionFilter,
    },
    {
      provide: APP_FILTER,
      useClass: ValidationExceptionFilter,
    },
    {
      provide: APP_FILTER,
      useClass: BaseCustomExceptionFilter,
    },
  ],
})
export class HttpExceptionFiltersModule {}
