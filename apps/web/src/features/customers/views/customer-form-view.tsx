import { Link } from '@tanstack/react-router';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Loader2,
  MapPin,
  Plus,
  Save,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useFieldArray, type UseFormReturn } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox';
import { FieldError } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { CustomerModel } from '../model/customer.types';
import { useCustomerFormViewModel } from '../view-model/use-customer-form-view-model';
import { useOwnerOptionsViewModel } from '../view-model/use-owner-options-view-model';
import { CustomerAddressFields } from './customer-address-fields';

type CustomerFormViewProps = {
  customer?: CustomerModel['Detail'];
  customerId?: string;
  error?: unknown;
  isLoading?: boolean;
  mode: 'create' | 'edit';
  onSaved?: (customer: CustomerModel['Detail']) => void;
};

type OwnerComboboxProps = {
  error?: string;
  form: UseFormReturn<CustomerModel['FormInput']>;
  initialOwner?: CustomerModel['OwnerOption'];
};

type CustomerFormAddress = NonNullable<CustomerModel['FormInput']['addresses']>[number];

const emptyAddress: CustomerFormAddress = {
  street: null,
  number: null,
  city: '',
  state: '',
  country: null,
  postalCode: null,
  complement: null,
};

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unexpected API error';
}

function OwnerCombobox(props: OwnerComboboxProps): React.ReactElement {
  const [selectedOwner, setSelectedOwner] = useState<CustomerModel['OwnerOption'] | null>(
    props.initialOwner ?? null,
  );
  const [ownerSearch, setOwnerSearch] = useState(props.initialOwner?.name ?? '');
  const ownerOptionsVm = useOwnerOptionsViewModel({ search: ownerSearch, limit: 20 });

  useEffect(() => {
    if (props.initialOwner !== undefined) {
      setSelectedOwner(props.initialOwner);
      setOwnerSearch(props.initialOwner.name);
      props.form.setValue('ownerId', props.initialOwner.id, {
        shouldDirty: false,
        shouldValidate: false,
      });
    }
  }, [props.form, props.initialOwner]);

  const ownerOptions = useMemo(() => {
    if (
      selectedOwner === null ||
      ownerOptionsVm.options.some((owner) => owner.id === selectedOwner.id)
    ) {
      return ownerOptionsVm.options;
    }

    return [selectedOwner, ...ownerOptionsVm.options];
  }, [ownerOptionsVm.options, selectedOwner]);

  return (
    <div className="space-y-2">
      <Label htmlFor="customer-owner">Owner</Label>
      <input type="hidden" {...props.form.register('ownerId')} />
      <Combobox<CustomerModel['OwnerOption']>
        value={selectedOwner}
        items={ownerOptions}
        filteredItems={ownerOptions}
        filter={null}
        itemToStringLabel={(owner) => `${owner.name} ${owner.email}`}
        itemToStringValue={(owner) => owner.id}
        isItemEqualToValue={(item, value) => item.id === value.id}
        onInputValueChange={(value) => {
          setOwnerSearch(value);
        }}
        onValueChange={(owner) => {
          setSelectedOwner(owner);
          props.form.setValue('ownerId', owner?.id ?? '', {
            shouldDirty: true,
            shouldValidate: true,
          });
        }}
      >
        <ComboboxInput
          id="customer-owner"
          className="w-full"
          placeholder="Search owners"
          showClear
          aria-invalid={props.error !== undefined}
          aria-describedby={props.error === undefined ? undefined : 'customer-owner-error'}
        />
        <ComboboxContent>
          <ComboboxEmpty>
            {ownerOptionsVm.isLoading ? 'Loading owners...' : 'No owners found'}
          </ComboboxEmpty>
          <ComboboxList>
            {(owner: CustomerModel['OwnerOption'], index: number) => (
              <ComboboxItem key={owner.id} value={owner} index={index}>
                <span className="min-w-0">
                  <span className="block truncate font-medium">{owner.name}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {owner.email}
                  </span>
                </span>
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      {ownerOptionsVm.isError ? (
        <p className="text-sm text-destructive">{getErrorMessage(ownerOptionsVm.error)}</p>
      ) : null}
      <FieldError id="customer-owner-error">{props.error}</FieldError>
    </div>
  );
}

export function CustomerFormView(props: CustomerFormViewProps): React.ReactElement {
  const vm = useCustomerFormViewModel({
    customer: props.customer,
    customerId: props.customerId,
    onSuccess: props.onSaved,
  });
  const { fields, append, remove } = useFieldArray({
    control: vm.form.control,
    name: 'addresses',
    keyName: 'fieldId',
  });
  const { formState, register } = vm.form;
  const title = props.mode === 'create' ? 'New customer' : 'Edit customer';
  const description =
    props.mode === 'create'
      ? 'Create a customer with required ownership and optional enrichment fields.'
      : 'Update customer identity, owner, contact details, and addresses.';

  if (props.isLoading) {
    return (
      <main className="flex flex-1 items-center justify-center p-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          Loading customer
        </div>
      </main>
    );
  }

  if (props.error !== undefined) {
    return (
      <main className="flex flex-1 flex-col gap-4 p-4 md:p-6">
        <Button asChild variant="ghost" className="w-fit">
          <Link to="/customers">
            <ArrowLeft data-icon="inline-start" aria-hidden="true" />
            Customers
          </Link>
        </Button>
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-medium">Could not load customer.</p>
            <p>{getErrorMessage(props.error)}</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-w-0 flex-1 flex-col gap-6 p-4 md:p-6">
      <section className="flex flex-col gap-3 border-b pb-6">
        <Button asChild variant="ghost" className="w-fit px-0">
          <Link
            to={props.customerId === undefined ? '/customers' : '/customers/$customerId'}
            params={
              props.customerId === undefined ? undefined : { customerId: props.customerId }
            }
          >
            <ArrowLeft data-icon="inline-start" aria-hidden="true" />
            {props.customerId === undefined ? 'Customers' : 'Customer detail'}
          </Link>
        </Button>
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Building2 aria-hidden="true" />
          </div>
          <div className="min-w-0 space-y-1">
            <h2 className="font-heading text-2xl font-semibold tracking-tight md:text-3xl">
              {title}
            </h2>
            <p className="max-w-3xl text-sm leading-6 text-muted-foreground">{description}</p>
          </div>
        </div>
      </section>

      <form
        className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]"
        onSubmit={(event) => {
          void vm.submit(event);
        }}
      >
        <div className="grid min-w-0 gap-4">
          <section className="rounded-lg border bg-card p-4 shadow-sm">
            <h3 className="mb-4 font-heading text-base font-semibold">Identity</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="customer-name">Name</Label>
                <Input
                  id="customer-name"
                  aria-invalid={formState.errors.name !== undefined}
                  aria-describedby={
                    formState.errors.name === undefined ? undefined : 'customer-name-error'
                  }
                  placeholder="Acme Ltd"
                  {...register('name')}
                />
                <FieldError id="customer-name-error">{formState.errors.name?.message}</FieldError>
              </div>

              <div className="space-y-2">
                <Label htmlFor="customer-email">Email</Label>
                <Input
                  id="customer-email"
                  type="email"
                  aria-invalid={formState.errors.email !== undefined}
                  aria-describedby={
                    formState.errors.email === undefined ? undefined : 'customer-email-error'
                  }
                  placeholder="finance@acme.example"
                  {...register('email')}
                />
                <FieldError id="customer-email-error">{formState.errors.email?.message}</FieldError>
              </div>

              <OwnerCombobox
                form={vm.form}
                initialOwner={props.customer?.owner}
                error={formState.errors.ownerId?.message}
              />

              <div className="space-y-2">
                <Label htmlFor="customer-phone">Phone</Label>
                <Input id="customer-phone" placeholder="+1 555 0100" {...register('phone')} />
              </div>
            </div>
          </section>

          <section className="rounded-lg border bg-card p-4 shadow-sm">
            <h3 className="mb-4 font-heading text-base font-semibold">Web and social</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="customer-website">Website</Label>
                <Input
                  id="customer-website"
                  placeholder="https://acme.example"
                  aria-invalid={formState.errors.website !== undefined}
                  aria-describedby={
                    formState.errors.website === undefined ? undefined : 'customer-website-error'
                  }
                  {...register('website')}
                />
                <FieldError id="customer-website-error">
                  {formState.errors.website?.message}
                </FieldError>
              </div>

              <div className="space-y-2">
                <Label htmlFor="customer-avatar">Avatar URL</Label>
                <Input id="customer-avatar" placeholder="https://..." {...register('avatarUrl')} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="customer-linkedin">LinkedIn URL</Label>
                <Input
                  id="customer-linkedin"
                  placeholder="https://linkedin.com/company/acme"
                  aria-invalid={formState.errors.linkedInUrl !== undefined}
                  aria-describedby={
                    formState.errors.linkedInUrl === undefined
                      ? undefined
                      : 'customer-linkedin-error'
                  }
                  {...register('linkedInUrl')}
                />
                <FieldError id="customer-linkedin-error">
                  {formState.errors.linkedInUrl?.message}
                </FieldError>
              </div>

              <div className="space-y-2">
                <Label htmlFor="customer-instagram">Instagram URL</Label>
                <Input
                  id="customer-instagram"
                  placeholder="https://instagram.com/acme"
                  aria-invalid={formState.errors.instagramUrl !== undefined}
                  aria-describedby={
                    formState.errors.instagramUrl === undefined
                      ? undefined
                      : 'customer-instagram-error'
                  }
                  {...register('instagramUrl')}
                />
                <FieldError id="customer-instagram-error">
                  {formState.errors.instagramUrl?.message}
                </FieldError>
              </div>
            </div>
          </section>

          <section className="rounded-lg border bg-card p-4 shadow-sm">
            <h3 className="mb-4 font-heading text-base font-semibold">Contact notes</h3>
            <div className="space-y-2">
              <Label htmlFor="customer-contact">Contact</Label>
              <Textarea
                id="customer-contact"
                className="min-h-28"
                placeholder="Primary contact, billing notes, or operational context"
                {...register('contact')}
              />
            </div>
          </section>

          <section className="rounded-lg border bg-card p-4 shadow-sm">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="size-4 text-muted-foreground" aria-hidden="true" />
                <h3 className="font-heading text-base font-semibold">Addresses</h3>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  append(emptyAddress);
                }}
              >
                <Plus data-icon="inline-start" aria-hidden="true" />
                Add address
              </Button>
            </div>

            {fields.length === 0 ? (
              <div className="rounded-md border border-dashed p-5 text-sm text-muted-foreground">
                No addresses added. City and state are required for each address.
              </div>
            ) : (
              <div className="grid gap-4">
                {fields.map((field, index) => (
                  <CustomerAddressFields
                    key={field.fieldId}
                    errors={formState.errors}
                    field={field}
                    index={index}
                    onRemove={remove}
                    register={register}
                  />
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="grid gap-4 self-start">
          <section className="rounded-lg border bg-card p-4 shadow-sm">
            <h3 className="mb-2 font-heading text-base font-semibold">Required fields</h3>
            <p className="text-sm leading-6 text-muted-foreground">
              Name, email, and owner are required. Address city and state are required only when an
              address section is added.
            </p>
          </section>

          {vm.error ? (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-medium">Could not save customer.</p>
                <p>{getErrorMessage(vm.error)}</p>
              </div>
            </div>
          ) : null}

          <section className="rounded-lg border bg-card p-4 shadow-sm">
            <Button className="w-full" type="submit" disabled={vm.isSubmitting}>
              {vm.isSubmitting ? (
                <Loader2 data-icon="inline-start" className="animate-spin" aria-hidden="true" />
              ) : (
                <Save data-icon="inline-start" aria-hidden="true" />
              )}
              {vm.isSubmitting ? 'Saving...' : 'Save customer'}
            </Button>
          </section>
        </aside>
      </form>
    </main>
  );
}
