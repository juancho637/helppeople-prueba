import { AppConfigType, NatsConfigType } from './configs';

export type ConfigurationType = {
  app: AppConfigType;
  nats: NatsConfigType;
};
