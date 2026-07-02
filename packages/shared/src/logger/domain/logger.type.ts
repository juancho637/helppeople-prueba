import { BaseCustomException } from '../../exception/infrastructure';

export type LoggerLevel = 'debug' | 'info' | 'warn' | 'error' | 'verbose';

export type LoggerType = {
  context: string;
  message: BaseCustomException | string | object;
  trace?: string | object;
  requestId?: string;
  extra?: Record<string, unknown>;
};
