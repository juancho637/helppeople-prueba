import { BaseConfig } from '@repo/shared';
import { NatsConfigType } from '../../domain';

export class NatsConfig extends BaseConfig<NatsConfigType> {
  protected build(): NatsConfigType {
    return {
      url: process.env.NATS_URL ?? 'nats://localhost:4222',
    };
  }
}
