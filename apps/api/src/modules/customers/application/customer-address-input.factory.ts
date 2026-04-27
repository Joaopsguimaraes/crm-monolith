import { randomUUID } from 'node:crypto';
import { CustomerAddress } from '../domain/customer-address';
import { customerInputNormalizer } from './customer-input-normalizer';

type CustomerAddressInput = {
  id?: string;
  street?: string | null;
  number?: string | null;
  city: string;
  state: string;
  country?: string | null;
  postalCode?: string | null;
  complement?: string | null;
};

export const customerAddressInputFactory = {
  fromInput(customerId: string, addresses: CustomerAddressInput[] = []): CustomerAddress[] {
    return addresses.map((address) =>
      CustomerAddress.create({
        id: address.id ?? randomUUID(),
        customerId,
        street: customerInputNormalizer.addressField(address.street),
        number: customerInputNormalizer.addressField(address.number),
        city: customerInputNormalizer.requiredString(address.city, 'Customer address city'),
        state: customerInputNormalizer.requiredString(address.state, 'Customer address state'),
        country: customerInputNormalizer.addressField(address.country),
        postalCode: customerInputNormalizer.addressField(address.postalCode),
        complement: customerInputNormalizer.addressField(address.complement),
      }),
    );
  },
};
