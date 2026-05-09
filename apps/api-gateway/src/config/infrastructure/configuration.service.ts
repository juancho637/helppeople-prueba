import { ConfigurationType } from '../domain';
import { AppConfig, NatsConfig } from './configs';

export class ConfigurationService {
  private static instance: ConfigurationService;

  static getInstance(): ConfigurationService {
    if (!ConfigurationService.instance) {
      ConfigurationService.instance = new ConfigurationService();
    }

    return ConfigurationService.instance;
  }

  getConfig(): ConfigurationType {
    return {
      app: AppConfig.getInstance().config,
      nats: NatsConfig.getInstance().config,
    };
  }
}
