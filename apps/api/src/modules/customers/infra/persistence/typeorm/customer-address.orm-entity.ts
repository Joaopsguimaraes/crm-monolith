import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { CustomerOrmEntity } from './customer.orm-entity';

@Entity('customer_addresses')
export class CustomerAddressOrmEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column({ name: 'customer_id', type: 'uuid' })
  customerId!: string;

  @ManyToOne(() => CustomerOrmEntity, (customer) => customer.addresses, {
    nullable: false,
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  @JoinColumn({ name: 'customer_id' })
  customer!: CustomerOrmEntity;

  @Column({ type: 'varchar', length: 160, nullable: true })
  street!: string | null;

  @Column({ type: 'varchar', length: 40, nullable: true })
  number!: string | null;

  @Column({ type: 'varchar', length: 120 })
  city!: string;

  @Column({ type: 'varchar', length: 120 })
  state!: string;

  @Column({ type: 'varchar', length: 120, nullable: true })
  country!: string | null;

  @Column({ name: 'postal_code', type: 'varchar', length: 40, nullable: true })
  postalCode!: string | null;

  @Column({ type: 'varchar', length: 160, nullable: true })
  complement!: string | null;
}
