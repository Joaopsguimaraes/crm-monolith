import { Link, useNavigate } from '@tanstack/react-router';
import { format } from 'date-fns';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CalendarClock,
  Edit,
  ExternalLink,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Power,
  UserRound,
} from 'lucide-react';
import { useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import type { CustomerModel } from '../model/customer.types';
import { useCustomerDetailViewModel } from '../view-model/use-customer-detail-view-model';
import { useDeactivateCustomerViewModel } from '../view-model/use-deactivate-customer-view-model';

type CustomerDetailViewProps = {
  customerId: string;
};

function formatDateTime(value: string): string {
  return format(new Date(value), 'MMM d, yyyy h:mm a');
}

function optionalText(value: string | null | undefined): string {
  return value === null || value === undefined || value.length === 0 ? 'Not provided' : value;
}

function detailLink(label: string, href: string | null): React.ReactElement | null {
  if (href === null) {
    return null;
  }

  return (
    <a
      className="inline-flex min-w-0 items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
      href={href}
      target="_blank"
      rel="noreferrer"
    >
      <span className="truncate">{label}</span>
      <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
    </a>
  );
}

function DeactivateCustomerDialog(props: {
  customer: CustomerModel['Detail'];
}): React.ReactElement | null {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const deactivateVm = useDeactivateCustomerViewModel();

  if (!props.customer.isActive) {
    return null;
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="destructive">
          <Power data-icon="inline-start" aria-hidden="true" />
          Deactivate
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive">
            <Power aria-hidden="true" />
          </AlertDialogMedia>
          <AlertDialogTitle>Deactivate {props.customer.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            This keeps the customer record and audit history, but removes it from active customer
            lists until the inactive status filter is selected.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {deactivateVm.error ? (
          <div role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
            {deactivateVm.error.message}
          </div>
        ) : null}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deactivateVm.isDeactivating}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={deactivateVm.isDeactivating}
            onClick={(event) => {
              event.preventDefault();
              deactivateVm
                .deactivateAsync(props.customer.id)
                .then(() => {
                  setOpen(false);
                  void navigate({ to: '/customers' });
                })
                .catch(() => undefined);
            }}
          >
            {deactivateVm.isDeactivating ? 'Deactivating...' : 'Deactivate customer'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function CustomerDetailView(props: CustomerDetailViewProps): React.ReactElement {
  const vm = useCustomerDetailViewModel(props.customerId);

  if (vm.isLoading) {
    return (
      <main className="flex flex-1 items-center justify-center p-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          Loading customer
        </div>
      </main>
    );
  }

  if (vm.isError) {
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
            <p>{vm.error instanceof Error ? vm.error.message : 'Unexpected API error'}</p>
          </div>
        </div>
      </main>
    );
  }

  if (vm.customer === undefined) {
    return (
      <main className="flex flex-1 flex-col gap-4 p-4 md:p-6">
        <Button asChild variant="ghost" className="w-fit">
          <Link to="/customers">
            <ArrowLeft data-icon="inline-start" aria-hidden="true" />
            Customers
          </Link>
        </Button>
        <div className="rounded-lg border bg-card p-6 text-sm text-muted-foreground">
          Customer not found.
        </div>
      </main>
    );
  }

  const customer = vm.customer;

  return (
    <main className="flex min-w-0 flex-1 flex-col gap-6 p-4 md:p-6">
      <section className="flex flex-col gap-4 border-b pb-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 space-y-3">
          <Button asChild variant="ghost" className="w-fit px-0">
            <Link to="/customers">
              <ArrowLeft data-icon="inline-start" aria-hidden="true" />
              Customers
            </Link>
          </Button>
          <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Building2 aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate font-heading text-2xl font-semibold tracking-tight md:text-3xl">
                  {customer.name}
                </h2>
                <Badge variant={customer.isActive ? 'secondary' : 'outline'}>
                  {customer.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <p className="truncate text-sm text-muted-foreground">{customer.email}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button asChild variant="outline">
            <Link to="/customers/$customerId/edit" params={{ customerId: customer.id }}>
              <Edit data-icon="inline-start" aria-hidden="true" />
              Edit
            </Link>
          </Button>
          <DeactivateCustomerDialog customer={customer} />
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid min-w-0 gap-4">
          <div className="rounded-lg border bg-card p-4 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <Mail className="size-4 text-muted-foreground" aria-hidden="true" />
              <h3 className="font-heading text-base font-semibold">Contact</h3>
            </div>
            <dl className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1">
                <dt className="text-sm font-medium text-muted-foreground">Email</dt>
                <dd className="break-words text-sm">{customer.email}</dd>
              </div>
              <div className="space-y-1">
                <dt className="text-sm font-medium text-muted-foreground">Phone</dt>
                <dd className="break-words text-sm">{optionalText(customer.phone)}</dd>
              </div>
              <div className="space-y-1 md:col-span-2">
                <dt className="text-sm font-medium text-muted-foreground">Contact notes</dt>
                <dd className="whitespace-pre-wrap break-words text-sm">
                  {optionalText(customer.contact)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-lg border bg-card p-4 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <ExternalLink className="size-4 text-muted-foreground" aria-hidden="true" />
              <h3 className="font-heading text-base font-semibold">Web and social</h3>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Website</p>
                {detailLink(optionalText(customer.website), customer.website) ?? (
                  <p className="text-sm">Not provided</p>
                )}
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Avatar URL</p>
                {detailLink(optionalText(customer.avatarUrl), customer.avatarUrl) ?? (
                  <p className="text-sm">Not provided</p>
                )}
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">LinkedIn</p>
                {detailLink(optionalText(customer.linkedInUrl), customer.linkedInUrl) ?? (
                  <p className="text-sm">Not provided</p>
                )}
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Instagram</p>
                {detailLink(optionalText(customer.instagramUrl), customer.instagramUrl) ?? (
                  <p className="text-sm">Not provided</p>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-lg border bg-card p-4 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <MapPin className="size-4 text-muted-foreground" aria-hidden="true" />
              <h3 className="font-heading text-base font-semibold">Addresses</h3>
            </div>
            {customer.addresses.length === 0 ? (
              <p className="text-sm text-muted-foreground">No addresses registered.</p>
            ) : (
              <div className="grid gap-3">
                {customer.addresses.map((address, index) => (
                  <article key={address.id} className="rounded-md border bg-muted/30 p-3">
                    <p className="mb-2 text-sm font-medium">Address {index + 1}</p>
                    <dl className="grid gap-3 text-sm md:grid-cols-2">
                      <div>
                        <dt className="text-muted-foreground">City</dt>
                        <dd>{address.city}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">State</dt>
                        <dd>{address.state}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Street</dt>
                        <dd>{optionalText(address.street)}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Number</dt>
                        <dd>{optionalText(address.number)}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Country</dt>
                        <dd>{optionalText(address.country)}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Postal code</dt>
                        <dd>{optionalText(address.postalCode)}</dd>
                      </div>
                      <div className="md:col-span-2">
                        <dt className="text-muted-foreground">Complement</dt>
                        <dd>{optionalText(address.complement)}</dd>
                      </div>
                    </dl>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>

        <aside className="grid gap-4 self-start">
          <div className="rounded-lg border bg-card p-4 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <UserRound className="size-4 text-muted-foreground" aria-hidden="true" />
              <h3 className="font-heading text-base font-semibold">Owner</h3>
            </div>
            <div className="min-w-0 space-y-1">
              <p className="truncate font-medium">{customer.owner.name}</p>
              <p className="truncate text-sm text-muted-foreground">{customer.owner.email}</p>
            </div>
          </div>

          <div className="rounded-lg border bg-card p-4 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <CalendarClock className="size-4 text-muted-foreground" aria-hidden="true" />
              <h3 className="font-heading text-base font-semibold">Audit</h3>
            </div>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="font-medium text-muted-foreground">Created</dt>
                <dd>{formatDateTime(customer.createdAt)}</dd>
              </div>
              <Separator />
              <div>
                <dt className="font-medium text-muted-foreground">Updated</dt>
                <dd>{formatDateTime(customer.updatedAt)}</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-lg border bg-card p-4 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <Phone className="size-4 text-muted-foreground" aria-hidden="true" />
              <h3 className="font-heading text-base font-semibold">Record status</h3>
            </div>
            <p className="text-sm leading-6 text-muted-foreground">
              {customer.isActive
                ? 'This customer is active and appears in the default list.'
                : 'This customer is inactive and appears only when inactive records are selected.'}
            </p>
          </div>
        </aside>
      </section>
    </main>
  );
}
