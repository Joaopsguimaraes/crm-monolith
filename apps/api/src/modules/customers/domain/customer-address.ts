import { customerString } from './string-normalizer';

export class CustomerAddress {
  private constructor(
    private readonly props: {
      id: string;
      customerId: string;
      street: string | null;
      number: string | null;
      city: string;
      state: string;
      country: string | null;
      postalCode: string | null;
      complement: string | null;
    },
  ) {}

  static create(input: {
    id: string;
    customerId: string;
    street?: string | null;
    number?: string | null;
    city: string;
    state: string;
    country?: string | null;
    postalCode?: string | null;
    complement?: string | null;
  }): CustomerAddress {
    return new CustomerAddress({
      id: input.id,
      customerId: input.customerId,
      street: customerString.optional(input.street),
      number: customerString.optional(input.number),
      city: customerString.required(input.city, 'Customer address city'),
      state: customerString.required(input.state, 'Customer address state'),
      country: customerString.optional(input.country),
      postalCode: customerString.optional(input.postalCode),
      complement: customerString.optional(input.complement),
    });
  }

  static restore(props: {
    id: string;
    customerId: string;
    street: string | null;
    number: string | null;
    city: string;
    state: string;
    country: string | null;
    postalCode: string | null;
    complement: string | null;
  }): CustomerAddress {
    return CustomerAddress.create(props);
  }

  withCustomerId(customerId: string): CustomerAddress {
    return CustomerAddress.create({
      ...this.props,
      customerId,
    });
  }

  get id(): string {
    return this.props.id;
  }

  get customerId(): string {
    return this.props.customerId;
  }

  get street(): string | null {
    return this.props.street;
  }

  get number(): string | null {
    return this.props.number;
  }

  get city(): string {
    return this.props.city;
  }

  get state(): string {
    return this.props.state;
  }

  get country(): string | null {
    return this.props.country;
  }

  get postalCode(): string | null {
    return this.props.postalCode;
  }

  get complement(): string | null {
    return this.props.complement;
  }
}
