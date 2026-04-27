import { CustomerAddress } from './customer-address';
import { customerString } from './string-normalizer';

export class Customer {
  private constructor(
    private props: {
      id: string;
      name: string;
      email: string;
      ownerId: string;
      avatarUrl: string | null;
      linkedInUrl: string | null;
      instagramUrl: string | null;
      website: string | null;
      phone: string | null;
      contact: string | null;
      isActive: boolean;
      addresses: CustomerAddress[];
      createdAt: Date;
      updatedAt: Date;
    },
  ) {}

  static create(input: {
    id: string;
    name: string;
    email: string;
    ownerId: string;
    avatarUrl?: string | null;
    linkedInUrl?: string | null;
    instagramUrl?: string | null;
    website?: string | null;
    phone?: string | null;
    contact?: string | null;
    addresses?: CustomerAddress[];
    now?: Date;
  }): Customer {
    const now = input.now ?? new Date();
    const customer = new Customer({
      id: input.id,
      name: customerString.required(input.name, 'Customer name'),
      email: customerString.email(input.email),
      ownerId: customerString.required(input.ownerId, 'Customer owner'),
      avatarUrl: customerString.optional(input.avatarUrl),
      linkedInUrl: customerString.optional(input.linkedInUrl),
      instagramUrl: customerString.optional(input.instagramUrl),
      website: customerString.optional(input.website),
      phone: customerString.optional(input.phone),
      contact: customerString.optional(input.contact),
      isActive: true,
      addresses: [],
      createdAt: now,
      updatedAt: now,
    });

    customer.replaceAddresses(input.addresses ?? [], now);
    customer.props.updatedAt = now;
    return customer;
  }

  static restore(props: {
    id: string;
    name: string;
    email: string;
    ownerId: string;
    avatarUrl: string | null;
    linkedInUrl: string | null;
    instagramUrl: string | null;
    website: string | null;
    phone: string | null;
    contact: string | null;
    isActive: boolean;
    addresses: CustomerAddress[];
    createdAt: Date;
    updatedAt: Date;
  }): Customer {
    return new Customer({
      ...props,
      name: customerString.required(props.name, 'Customer name'),
      email: customerString.email(props.email),
      ownerId: customerString.required(props.ownerId, 'Customer owner'),
      avatarUrl: customerString.optional(props.avatarUrl),
      linkedInUrl: customerString.optional(props.linkedInUrl),
      instagramUrl: customerString.optional(props.instagramUrl),
      website: customerString.optional(props.website),
      phone: customerString.optional(props.phone),
      contact: customerString.optional(props.contact),
      addresses: props.addresses.map((address) => address.withCustomerId(props.id)),
    });
  }

  update(input: {
    name: string;
    email: string;
    ownerId: string;
    avatarUrl?: string | null;
    linkedInUrl?: string | null;
    instagramUrl?: string | null;
    website?: string | null;
    phone?: string | null;
    contact?: string | null;
    addresses?: CustomerAddress[];
    now?: Date;
  }): void {
    this.props = {
      ...this.props,
      name: customerString.required(input.name, 'Customer name'),
      email: customerString.email(input.email),
      ownerId: customerString.required(input.ownerId, 'Customer owner'),
      avatarUrl: customerString.optional(input.avatarUrl),
      linkedInUrl: customerString.optional(input.linkedInUrl),
      instagramUrl: customerString.optional(input.instagramUrl),
      website: customerString.optional(input.website),
      phone: customerString.optional(input.phone),
      contact: customerString.optional(input.contact),
      updatedAt: input.now ?? new Date(),
    };

    if (input.addresses) {
      this.replaceAddresses(input.addresses, this.props.updatedAt);
    }
  }

  replaceAddresses(addresses: CustomerAddress[], now: Date = new Date()): void {
    this.props = {
      ...this.props,
      addresses: addresses.map((address) => address.withCustomerId(this.id)),
      updatedAt: now,
    };
  }

  deactivate(now: Date = new Date()): void {
    this.props = {
      ...this.props,
      isActive: false,
      updatedAt: now,
    };
  }

  get id(): string {
    return this.props.id;
  }

  get name(): string {
    return this.props.name;
  }

  get email(): string {
    return this.props.email;
  }

  get ownerId(): string {
    return this.props.ownerId;
  }

  get avatarUrl(): string | null {
    return this.props.avatarUrl;
  }

  get linkedInUrl(): string | null {
    return this.props.linkedInUrl;
  }

  get instagramUrl(): string | null {
    return this.props.instagramUrl;
  }

  get website(): string | null {
    return this.props.website;
  }

  get phone(): string | null {
    return this.props.phone;
  }

  get contact(): string | null {
    return this.props.contact;
  }

  get isActive(): boolean {
    return this.props.isActive;
  }

  get addresses(): CustomerAddress[] {
    return [...this.props.addresses];
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }
}
