import { Link, useNavigate } from '@tanstack/react-router';
import { format } from 'date-fns';
import {
  AlertCircle,
  Building2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Plus,
  Search,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { CustomerModel } from '../model/customer.types';
import { useCustomersListViewModel } from '../view-model/use-customers-list-view-model';

const statusLabels: Record<CustomerModel['StatusFilter'], string> = {
  active: 'Active',
  inactive: 'Inactive',
  all: 'All statuses',
};

function formatDate(value: string): string {
  return format(new Date(value), 'MMM d, yyyy');
}

function getTotalPages(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / pageSize));
}

export function CustomersListView(): React.ReactElement {
  const vm = useCustomersListViewModel();
  const navigate = useNavigate();
  const totalPages = getTotalPages(vm.total, vm.pageSize);
  const resultStart = vm.total === 0 ? 0 : (vm.page - 1) * vm.pageSize + 1;
  const resultEnd = Math.min(vm.page * vm.pageSize, vm.total);

  const openCustomer = (customerId: string) => {
    void navigate({ to: '/customers/$customerId', params: { customerId } });
  };

  return (
    <main className="flex min-w-0 flex-1 flex-col gap-6 p-4 md:p-6">
      <section className="flex flex-col gap-4 border-b pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Building2 className="size-4" aria-hidden="true" />
            Customer operations
          </div>
          <div className="space-y-1">
            <h2 className="font-heading text-2xl font-semibold tracking-tight md:text-3xl">
              Customers
            </h2>
            <p className="text-sm leading-6 text-muted-foreground">
              Search customer records, review ownership, and keep inactive accounts out of the
              default workspace.
            </p>
          </div>
        </div>

        <Button asChild>
          <Link to="/customers/new">
            <Plus data-icon="inline-start" aria-hidden="true" />
            New customer
          </Link>
        </Button>
      </section>

      <section className="grid gap-3 rounded-lg border bg-card p-3 shadow-sm md:grid-cols-[minmax(0,1fr)_190px_120px] md:items-end">
        <div className="space-y-2">
          <Label htmlFor="customer-search">Search</Label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="customer-search"
              className="pl-9"
              placeholder="Search by name, email, or phone"
              value={vm.search}
              onChange={(event) => {
                vm.setSearch(event.target.value);
              }}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="customer-status">Status</Label>
          <Select
            value={vm.status}
            onValueChange={(value: CustomerModel['StatusFilter']) => {
              vm.setStatus(value);
            }}
          >
            <SelectTrigger id="customer-status" className="w-full">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(statusLabels).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="customer-page-size">Rows</Label>
          <Select
            value={String(vm.pageSize)}
            onValueChange={(value) => {
              vm.setPageSize(Number(value));
            }}
          >
            <SelectTrigger id="customer-page-size" className="w-full">
              <SelectValue placeholder="Rows" />
            </SelectTrigger>
            <SelectContent>
              {[10, 20, 50].map((pageSize) => (
                <SelectItem key={pageSize} value={String(pageSize)}>
                  {pageSize}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </section>

      {vm.isError ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-medium">Could not load customers.</p>
            <p>{vm.error instanceof Error ? vm.error.message : 'Unexpected API error'}</p>
          </div>
        </div>
      ) : null}

      <section className="min-w-0 rounded-lg border bg-card shadow-sm">
        <div className="flex min-h-12 items-center justify-between gap-3 border-b px-4 py-3">
          <p className="text-sm text-muted-foreground">
            {vm.isFetching
              ? 'Refreshing...'
              : `${String(resultStart)}-${String(resultEnd)} of ${String(vm.total)}`}
          </p>
          {vm.isFetching ? (
            <Loader2 className="size-4 animate-spin text-muted-foreground" aria-hidden="true" />
          ) : null}
        </div>

        {vm.isLoading ? (
          <div className="grid gap-3 p-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="h-16 animate-pulse rounded-md bg-muted" />
            ))}
          </div>
        ) : vm.isEmpty ? (
          <Empty className="border-0">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Building2 aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>No customers found</EmptyTitle>
              <EmptyDescription>
                Adjust search or status filters, or create a new customer record.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button asChild>
                <Link to="/customers/new">
                  <Plus data-icon="inline-start" aria-hidden="true" />
                  New customer
                </Link>
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden lg:table-cell">Updated</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {vm.customers.map((customer) => (
                <TableRow
                  key={customer.id}
                  role="link"
                  tabIndex={0}
                  className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onClick={() => {
                    openCustomer(customer.id);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      openCustomer(customer.id);
                    }
                  }}
                >
                  <TableCell className="min-w-[260px]">
                    <div className="min-w-0 space-y-1">
                      <p className="truncate font-medium text-foreground">{customer.name}</p>
                      <p className="truncate text-sm text-muted-foreground">{customer.email}</p>
                    </div>
                  </TableCell>
                  <TableCell className="min-w-[220px]">
                    <div className="min-w-0 space-y-1">
                      <p className="truncate font-medium">{customer.owner.name}</p>
                      <p className="truncate text-sm text-muted-foreground">
                        {customer.owner.email}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={customer.isActive ? 'secondary' : 'outline'}>
                      {customer.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground lg:table-cell">
                    {formatDate(customer.updatedAt)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>

      <nav
        className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        aria-label="Customer pagination"
      >
        <p className="text-sm text-muted-foreground">
          Page {vm.page} of {totalPages}
        </p>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={vm.page <= 1}
            onClick={() => {
              vm.setPage(Math.max(1, vm.page - 1));
            }}
          >
            <ChevronLeft data-icon="inline-start" aria-hidden="true" />
            Previous
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={vm.page >= totalPages}
            onClick={() => {
              vm.setPage(Math.min(totalPages, vm.page + 1));
            }}
          >
            Next
            <ChevronRight data-icon="inline-end" aria-hidden="true" />
          </Button>
        </div>
      </nav>
    </main>
  );
}
