import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DATABASE_CONFIG_NAMESPACE, DatabaseConfigType } from '../domain';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const db = config.get<DatabaseConfigType>(DATABASE_CONFIG_NAMESPACE);
        if (!db) {
          throw new Error(
            `Missing "${DATABASE_CONFIG_NAMESPACE}" configuration. ` +
              `Did you load it via ConfigurationModule.forRoot({ load: [databaseConfig] })?`,
          );
        }
        return {
          type: db.type ?? 'postgres',
          host: db.host,
          port: db.port,
          username: db.username,
          password: db.password,
          database: db.database,
          synchronize: db.synchronize ?? false,
          logging: db.logging ?? false,
          autoLoadEntities: true,
        };
      },
    }),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
