import { Trash2 } from 'lucide-react';
import type { FieldArrayWithId, FieldErrors, UseFormRegister } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { FieldError } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { CustomerModel } from '../model/customer.types';

type CustomerAddressFieldsProps = {
  errors: FieldErrors<CustomerModel['FormInput']>;
  field: FieldArrayWithId<CustomerModel['FormInput'], 'addresses', 'fieldId'>;
  index: number;
  onRemove: (index: number) => void;
  register: UseFormRegister<CustomerModel['FormInput']>;
};

export function CustomerAddressFields(props: CustomerAddressFieldsProps): React.ReactElement {
  const addressNumber = props.index + 1;
  const fieldId = props.field.fieldId;
  const addressPrefix = `addresses.${String(props.index)}` as `addresses.${number}`;
  const cityPath: `addresses.${number}.city` = `${addressPrefix}.city`;
  const statePath: `addresses.${number}.state` = `${addressPrefix}.state`;
  const streetPath: `addresses.${number}.street` = `${addressPrefix}.street`;
  const numberPath: `addresses.${number}.number` = `${addressPrefix}.number`;
  const countryPath: `addresses.${number}.country` = `${addressPrefix}.country`;
  const postalCodePath: `addresses.${number}.postalCode` = `${addressPrefix}.postalCode`;
  const complementPath: `addresses.${number}.complement` = `${addressPrefix}.complement`;
  const addressErrors = props.errors.addresses?.[props.index];

  return (
    <article className="rounded-md border bg-muted/20 p-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="font-medium">Address {addressNumber}</p>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            props.onRemove(props.index);
          }}
        >
          <Trash2 data-icon="inline-start" aria-hidden="true" />
          Remove
        </Button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor={`address-${fieldId}-city`}>City</Label>
          <Input
            id={`address-${fieldId}-city`}
            aria-invalid={addressErrors?.city !== undefined}
            aria-describedby={
              addressErrors?.city === undefined ? undefined : `address-${fieldId}-city-error`
            }
            {...props.register(cityPath)}
          />
          <FieldError id={`address-${fieldId}-city-error`}>
            {addressErrors?.city?.message}
          </FieldError>
        </div>

        <div className="space-y-2">
          <Label htmlFor={`address-${fieldId}-state`}>State</Label>
          <Input
            id={`address-${fieldId}-state`}
            aria-invalid={addressErrors?.state !== undefined}
            aria-describedby={
              addressErrors?.state === undefined ? undefined : `address-${fieldId}-state-error`
            }
            {...props.register(statePath)}
          />
          <FieldError id={`address-${fieldId}-state-error`}>
            {addressErrors?.state?.message}
          </FieldError>
        </div>

        <div className="space-y-2">
          <Label htmlFor={`address-${fieldId}-street`}>Street</Label>
          <Input id={`address-${fieldId}-street`} {...props.register(streetPath)} />
        </div>

        <div className="space-y-2">
          <Label htmlFor={`address-${fieldId}-number`}>Number</Label>
          <Input id={`address-${fieldId}-number`} {...props.register(numberPath)} />
        </div>

        <div className="space-y-2">
          <Label htmlFor={`address-${fieldId}-country`}>Country</Label>
          <Input id={`address-${fieldId}-country`} {...props.register(countryPath)} />
        </div>

        <div className="space-y-2">
          <Label htmlFor={`address-${fieldId}-postal-code`}>Postal code</Label>
          <Input id={`address-${fieldId}-postal-code`} {...props.register(postalCodePath)} />
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label htmlFor={`address-${fieldId}-complement`}>Complement</Label>
          <Input id={`address-${fieldId}-complement`} {...props.register(complementPath)} />
        </div>
      </div>
    </article>
  );
}
