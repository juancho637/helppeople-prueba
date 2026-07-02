import { Injectable, Logger } from '@nestjs/common';
import { LoggerLevel, LoggerServiceInterface, LoggerType } from '../domain';

/**
 * Logger estructurado: una línea = un JSON. Escribe directo a stdout/stderr
 * sin envoltorio ANSI del Logger nativo de Nest. Así Alloy puede parsear
 * cada línea con stage.json sin regex previo.
 */
@Injectable()
export class LoggerService extends Logger implements LoggerServiceInterface {
  debug(input: LoggerType): void {
    if (process.env.NODE_ENV === 'production') return;
    this.write('debug', input, process.stdout);
  }

  log(input: LoggerType): void {
    this.write('info', input, process.stdout);
  }

  error(input: LoggerType): void {
    this.write('error', input, process.stderr);
  }

  warn(input: LoggerType): void {
    this.write('warn', input, process.stderr);
  }

  verbose(input: LoggerType): void {
    if (process.env.NODE_ENV === 'production') return;
    this.write('verbose', input, process.stdout);
  }

  private write(
    level: LoggerLevel,
    input: LoggerType,
    stream: NodeJS.WriteStream,
  ): void {
    stream.write(this.format(level, input) + '\n');
  }

  private format(level: LoggerLevel, input: LoggerType): string {
    const messagePart =
      typeof input.message === 'string'
        ? { message: input.message }
        : input.message instanceof Error
          ? { message: input.message.message }
          : (input.message as Record<string, unknown>);

    return JSON.stringify({
      timestamp: new Date().toISOString(),
      level,
      context: input.context,
      requestId: input.requestId,
      ...messagePart,
      ...(input.extra ?? {}),
    });
  }
}
