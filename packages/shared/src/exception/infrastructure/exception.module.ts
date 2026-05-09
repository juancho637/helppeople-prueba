import { Module } from '@nestjs/common';
import { ExceptionService } from './exception.service';
import { ExceptionProvidersEnum } from '../domain';
import { LoggerModule } from '../../logger/infrastructure';

@Module({
  imports: [LoggerModule],
  providers: [
    {
      provide: ExceptionProvidersEnum.EXCEPTION_SERVICE,
      useClass: ExceptionService,
    },
  ],
  exports: [ExceptionProvidersEnum.EXCEPTION_SERVICE],
})
export class ExceptionModule {}
