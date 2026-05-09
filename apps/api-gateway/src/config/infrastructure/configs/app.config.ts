import { BaseConfig } from '@repo/shared';
import { AppConfigType } from '../../domain';

export class AppConfig extends BaseConfig<AppConfigType> {
  protected build(): AppConfigType {
    return {
      port: parseInt(process.env.PORT ?? '3000', 10),
    };
  }
}
