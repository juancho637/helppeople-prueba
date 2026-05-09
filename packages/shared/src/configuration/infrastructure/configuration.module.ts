import { DynamicModule, Module } from '@nestjs/common';
import { ConfigFactory, ConfigModule } from '@nestjs/config';

export interface ConfigurationModuleOptions {
  envFilePath?: string | string[];
  load?: ConfigFactory[];
  validate?: (config: Record<string, unknown>) => Record<string, unknown>;
  isGlobal?: boolean;
}

@Module({})
export class ConfigurationModule {
  static forRoot(options: ConfigurationModuleOptions = {}): DynamicModule {
    return {
      module: ConfigurationModule,
      imports: [
        ConfigModule.forRoot({
          isGlobal: options.isGlobal ?? true,
          envFilePath: options.envFilePath,
          load: options.load,
          validate: options.validate,
        }),
      ],
      exports: [ConfigModule],
    };
  }
}
