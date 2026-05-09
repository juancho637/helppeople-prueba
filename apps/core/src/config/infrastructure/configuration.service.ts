import { ConfigurationType } from '../domain';
import { DataBaseConfig } from './configs';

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
      database: DataBaseConfig.getInstance().config,
    };
  }
}
