import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { env } from './config/env';
import { CustomersModule } from './modules/customers/customers.module';
import { CustomerAddressOrmEntity } from './modules/customers/infra/persistence/typeorm/customer-address.orm-entity';
import { CustomerOrmEntity } from './modules/customers/infra/persistence/typeorm/customer.orm-entity';
import { HealthModule } from './modules/health/health.module';
import { UsersModule } from './modules/users/users.module';
import { UserOrmEntity } from './modules/users/infra/persistence/typeorm/user.orm-entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: env.DATABASE_HOST,
      port: env.DATABASE_PORT,
      username: env.DATABASE_USER,
      password: env.DATABASE_PASSWORD,
      database: env.DATABASE_NAME,
      entities: [UserOrmEntity, CustomerOrmEntity, CustomerAddressOrmEntity],
      synchronize: true,
    }),
    HealthModule,
    UsersModule,
    CustomersModule,
  ],
})
export class AppModule {}
