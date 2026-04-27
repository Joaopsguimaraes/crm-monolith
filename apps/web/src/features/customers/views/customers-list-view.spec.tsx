import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CustomerModel } from '../model/customer.types';
import { useCustomersListViewModel } from '../view-model/use-customers-list-view-model';
import { CustomersListView } from './customers-list-view';

type CustomersListVm = ReturnType<typeof useCustomersListViewModel>;

const customerId = 'd3d77ead-0f4f-404d-9c34-23df7777cb16';
const ownerId = '22d9f721-ef4c-44fb-b106-927e7db8348d';
const navigateMock = vi.hoisted(() => vi.fn());
const listVmState = vi.hoisted<{ current?: CustomersListVm }>(() => ({
  current: undefined,
}));

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children }: { children: React.ReactNode }) => <a href="/customers/new">{children}</a>,
  useNavigate: () => navigateMock,
}));

vi.mock('@/components/ui/select', async () => {
  const React = await import('react');
  type SelectContextValue = {
    onValueChange: (value: string) => void;
    value: string;
  };
  const SelectContext = React.createContext<SelectContextValue | null>(null);
  const labels: Record<string, string> = {
    active: 'Active',
    all: 'All statuses',
    inactive: 'Inactive',
  };

  function Select(props: {
    children: React.ReactNode;
    onValueChange: (value: string) => void;
    value: string;
  }) {
    return (
      <SelectContext.Provider value={{ onValueChange: props.onValueChange, value: props.value }}>
        <div>{props.children}</div>
      </SelectContext.Provider>
    );
  }

  function SelectTrigger(props: { children: React.ReactNode; id?: string }) {
    const label = props.id === 'customer-status' ? 'Status' : 'Rows';

    return (
      <button type="button" aria-label={label}>
        {props.children}
      </button>
    );
  }

  function SelectValue() {
    const context = React.useContext(SelectContext);
    const value = context?.value ?? '';

    return <span>{labels[value] ?? value}</span>;
  }

  function SelectItem(props: { children: React.ReactNode; value: string }) {
    const context = React.useContext(SelectContext);

    return (
      <button
        type="button"
        onClick={() => {
          context?.onValueChange(props.value);
        }}
      >
        {props.children}
      </button>
    );
  }

  return {
    Select,
    SelectContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    SelectItem,
    SelectTrigger,
    SelectValue,
  };
});

vi.mock('../view-model/use-customers-list-view-model', () => ({
  useCustomersListViewModel: () => listVmState.current!,
}));

function makeCustomerSummary(overrides: Partial<CustomerModel['Summary']> = {}) {
  return {
    id: customerId,
    name: 'Acme Ltd',
    email: 'sales@acme.example',
    phone: '+1 555 0100',
    owner: {
      id: ownerId,
      name: 'Ada Lovelace',
      email: 'ada@example.com',
    },
    isActive: true,
    createdAt: '2026-04-25T13:00:00.000Z',
    updatedAt: '2026-04-26T13:00:00.000Z',
    ...overrides,
  };
}

function makeListVm(overrides: Partial<CustomersListVm> = {}): CustomersListVm {
  return {
    customers: [makeCustomerSummary()],
    error: null,
    isEmpty: false,
    isError: false,
    isFetching: false,
    isLoading: false,
    page: 1,
    pageSize: 20,
    query: {
      page: 1,
      pageSize: 20,
      status: 'active',
    },
    search: '',
    setPage: vi.fn(),
    setPageSize: vi.fn(),
    setSearch: vi.fn(),
    setStatus: vi.fn(),
    status: 'active',
    total: 1,
    ...overrides,
  };
}

function getCurrentListVm(): CustomersListVm {
  return listVmState.current!;
}

function renderList() {
  const container = document.createElement('div');
  const root: Root = createRoot(container);
  document.body.append(container);

  act(() => {
    root.render(<CustomersListView />);
  });

  return {
    container,
    cleanup: () => {
      act(() => {
        root.unmount();
      });
      container.remove();
    },
  };
}

function setInputValue(input: HTMLInputElement, value: string) {
  const descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');

  descriptor?.set?.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

async function clickElement(element: Element) {
  await act(async () => {
    element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    await Promise.resolve();
  });
}

let cleanup: (() => void) | undefined;

describe('CustomersListView', () => {
  beforeEach(() => {
    listVmState.current = makeListVm();
  });

  afterEach(() => {
    cleanup?.();
    cleanup = undefined;
    navigateMock.mockReset();
    listVmState.current = undefined;
  });

  it('renders active customers by default and updates search/status filters', async () => {
    const rendered = renderList();
    cleanup = rendered.cleanup;

    expect(rendered.container.textContent).toContain('Acme Ltd');
    expect(
      rendered.container.querySelector<HTMLButtonElement>('button[aria-label="Status"]')
        ?.textContent,
    ).toContain('Active');

    setInputValue(rendered.container.querySelector<HTMLInputElement>('#customer-search')!, 'acme');
    expect(getCurrentListVm().setSearch).toHaveBeenCalledWith('acme');

    const inactiveButton = Array.from(rendered.container.querySelectorAll('button')).find(
      (button) => button.textContent === 'Inactive',
    );
    const allButton = Array.from(rendered.container.querySelectorAll('button')).find(
      (button) => button.textContent === 'All statuses',
    );

    await clickElement(inactiveButton!);
    await clickElement(allButton!);

    expect(getCurrentListVm().setStatus).toHaveBeenCalledWith('inactive');
    expect(getCurrentListVm().setStatus).toHaveBeenCalledWith('all');
  });

  it('renders inactive and all status labels from the filter state', () => {
    listVmState.current = makeListVm({
      customers: [makeCustomerSummary({ isActive: false })],
      status: 'inactive',
    });
    const rendered = renderList();
    cleanup = rendered.cleanup;

    expect(
      rendered.container.querySelector<HTMLButtonElement>('button[aria-label="Status"]')
        ?.textContent,
    ).toContain('Inactive');
    expect(rendered.container.textContent).toContain('Inactive');

    cleanup();
    listVmState.current = makeListVm({ status: 'all' });
    const allRendered = renderList();
    cleanup = allRendered.cleanup;

    expect(
      allRendered.container.querySelector<HTMLButtonElement>('button[aria-label="Status"]')
        ?.textContent,
    ).toContain('All statuses');
  });

  it('renders the empty state when filters return no customers', () => {
    listVmState.current = makeListVm({
      customers: [],
      isEmpty: true,
      total: 0,
    });
    const rendered = renderList();
    cleanup = rendered.cleanup;

    expect(rendered.container.textContent).toContain('No customers found');
    expect(rendered.container.textContent).toContain('Adjust search or status filters');
  });

  it('navigates to the detail route when a customer row is opened', async () => {
    const rendered = renderList();
    cleanup = rendered.cleanup;
    const row = rendered.container.querySelector<HTMLElement>('tr[role="link"]');

    expect(row).not.toBeNull();
    await clickElement(row!);

    expect(navigateMock).toHaveBeenCalledWith({
      params: { customerId },
      to: '/customers/$customerId',
    });
  });
});
