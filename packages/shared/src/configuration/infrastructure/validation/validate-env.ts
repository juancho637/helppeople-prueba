import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';

export type EnvSchemaConstructor<T extends object> = new () => T;

export function validateEnv<T extends object>(
  SchemaClass: EnvSchemaConstructor<T>,
) {
  return (config: Record<string, unknown>): Record<string, unknown> => {
    const validatedConfig = plainToInstance(SchemaClass, config, {
      enableImplicitConversion: false,
    });

    const errors = validateSync(validatedConfig as object, {
      whitelist: false,
      forbidNonWhitelisted: false,
      skipMissingProperties: false,
    });

    if (errors.length > 0) {
      const messages = errors.flatMap((error) =>
        Object.values(error.constraints ?? {}).map(
          (msg) => `  - ${error.property}: ${msg}`,
        ),
      );

      throw new Error(`Environment validation failed:\n${messages.join('\n')}`);
    }

    return config;
  };
}
