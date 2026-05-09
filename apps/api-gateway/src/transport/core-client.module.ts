import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { NatsConfig } from '../config';

export const CORE_SERVICE = 'CORE_SERVICE';

@Module({
  imports: [
    ClientsModule.registerAsync([
      {
        name: CORE_SERVICE,
        useFactory: () => {
          const nats = NatsConfig.getInstance().config;
          return {
            transport: Transport.NATS,
            options: { servers: [nats.url] },
          };
        },
      },
    ]),
  ],
  exports: [ClientsModule],
})
export class CoreClientModule {}
