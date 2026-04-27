import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../users/users.module';
import { CreateCustomerUseCase } from './application/create-customer.use-case';
import { DeactivateCustomerUseCase } from './application/deactivate-customer.use-case';
import { GetCustomerUseCase } from './application/get-customer.use-case';
import { CUSTOMER_REPOSITORY } from './application/ports/customer-repository.token';
import { SearchCustomersUseCase } from './application/search-customers.use-case';
import { UpdateCustomerUseCase } from './application/update-customer.use-case';
import { CustomerAddressOrmEntity } from './infra/persistence/typeorm/customer-address.orm-entity';
import { CustomerOrmEntity } from './infra/persistence/typeorm/customer.orm-entity';
import { TypeOrmCustomerRepository } from './infra/persistence/typeorm/typeorm-customer.repository';
import { CustomersController } from './presentation/customers.controller';

@Module({
  imports: [TypeOrmModule.forFeature([CustomerOrmEntity, CustomerAddressOrmEntity]), UsersModule],
  controllers: [CustomersController],
  providers: [
    CreateCustomerUseCase,
    UpdateCustomerUseCase,
    GetCustomerUseCase,
    SearchCustomersUseCase,
    DeactivateCustomerUseCase,
    {
      provide: CUSTOMER_REPOSITORY,
      useClass: TypeOrmCustomerRepository,
    },
  ],
  exports: [
    CUSTOMER_REPOSITORY,
    CreateCustomerUseCase,
    UpdateCustomerUseCase,
    GetCustomerUseCase,
    SearchCustomersUseCase,
    DeactivateCustomerUseCase,
  ],
})
export class CustomersModule {}
