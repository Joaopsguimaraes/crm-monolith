import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CustomerModel } from '../model/customer.types';
import { useCustomerDetailViewModel } from '../view-model/use-customer-detail-view-model';
import { useDeactivateCustomerViewModel } from '../view-model/use-deactivate-customer-view-model';
import { CustomerDetailView } from './customer-detail-view';

type CustomerDetailVm = ReturnType<typeof useCustomerDetailViewModel>;
type DeactivateCustomerVm = ReturnType<typeof useDeactivateCustomerViewModel>;

const customerId = 'd3d77ead-0f4f-404d-9c34-23df7777cb16';
const ownerId = '22d9f721-ef4c-44fb-b106-927e7db8348d';
const addressId = 'f85f959a-0d77-4ec6-8a68-0bb2321663b7';
const navigateMock = vi.hoisted(() => vi.fn());
const detailVmState = vi.hoisted<{ current?: CustomerDetailVm }>(() => ({
  current: undefined,
}));
const deactivateVmState = vi.hoisted<{ current?: DeactivateCustomerVm }>(() => ({
  current: undefined,
}));

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => (
    <a href={to}>{children}</a>
  ),
  useNavigate: () => navigateMock,
}));

vi.mock('@/components/ui/alert-dialog', async () => {
  const React = await import('react');
  type DialogContextValue = {
    onOpenChange: (open: boolean) => void;
    open: boolean;
  };
  const DialogContext = React.createContext<DialogContextValue | null>(null);

  function AlertDialog(props: {
    children: React.ReactNode;
    onOpenChange: (open: boolean) => void;
    open: boolean;
  }) {
    return (
      <DialogContext.Provider value={{ onOpenChange: props.onOpenChange, open: props.open }}>
        <div>{props.children}</div>
      </DialogContext.Provider>
    );
  }

  function AlertDialogTrigger(props: { children: React.ReactElement }) {
    const context = React.useContext(DialogContext);
    const trigger = props.children as React.ReactElement<{
      onClick?: React.MouseEventHandler;
    }>;

    return React.cloneElement(trigger, {
      onClick: () => {
        context?.onOpenChange(true);
      },
    });
  }

  function AlertDialogContent(props: { children: React.ReactNode }) {
    const context = React.useContext(DialogContext);

    return context?.open === true ? <div role="alertdialog">{props.children}</div> : null;
  }

  function AlertDialogCancel(props: { children: React.ReactNode; disabled?: boolean }) {
    const context = React.useContext(DialogContext);

    return (
      <button
        type="button"
        disabled={props.disabled}
        onClick={() => {
          context?.onOpenChange(false);
        }}
      >
        {props.children}
      </button>
    );
  }

  function AlertDialogAction(props: {
    children: React.ReactNode;
    disabled?: boolean;
    onClick?: React.MouseEventHandler<HTMLButtonElement>;
  }) {
    return (
      <button type="button" disabled={props.disabled} onClick={props.onClick}>
        {props.children}
      </button>
    );
  }

  return {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription: ({ children }: { children: React.ReactNode }) => <p>{children}</p>,
    AlertDialogFooter: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    AlertDialogHeader: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    AlertDialogMedia: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    AlertDialogTitle: ({ children }: { children: React.ReactNode }) => <h3>{children}</h3>,
    AlertDialogTrigger,
  };
});

vi.mock('../view-model/use-customer-detail-view-model', () => ({
  useCustomerDetailViewModel: () => detailVmState.current!,
}));

vi.mock('../view-model/use-deactivate-customer-view-model', () => ({
  useDeactivateCustomerViewModel: () => deactivateVmState.current!,
}));

function makeCustomerDetail(overrides: Partial<CustomerModel['Detail']> = {}) {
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
    avatarUrl: 'https://acme.example/avatar.png',
    linkedInUrl: 'https://linkedin.com/company/acme',
    instagramUrl: 'https://instagram.com/acme',
    website: 'https://acme.example',
    contact: 'Primary contact is Morgan from finance.',
    isActive: true,
    addresses: [
      {
        id: addressId,
        street: 'Market Street',
        number: '10',
        city: 'Sao Paulo',
        state: 'SP',
        country: 'Brazil',
        postalCode: '01000-000',
        complement: 'Suite 42',
      },
    ],
    createdAt: '2026-04-25T13:00:00.000Z',
    updatedAt: '2026-04-26T13:00:00.000Z',
    ...overrides,
  };
}

function makeDetailVm(customer: CustomerModel['Detail'] | undefined): CustomerDetailVm {
  return {
    customer,
    error: null,
    isEmpty: customer === undefined,
    isError: false,
    isFetching: false,
    isLoading: false,
  };
}

function makeDeactivateVm(overrides: Partial<DeactivateCustomerVm> = {}): DeactivateCustomerVm {
  return {
    deactivate: vi.fn(),
    deactivateAsync: vi.fn().mockResolvedValue(undefined),
    error: null,
    isDeactivating: false,
    isSuccess: false,
    ...overrides,
  };
}

function renderDetail() {
  const container = document.createElement('div');
  const root: Root = createRoot(container);
  document.body.append(container);

  act(() => {
    root.render(<CustomerDetailView customerId={customerId} />);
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

async function clickElement(element: Element) {
  await act(async () => {
    element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    await Promise.resolve();
    await Promise.resolve();
  });
}

let cleanup: (() => void) | undefined;

describe('CustomerDetailView', () => {
  beforeEach(() => {
    detailVmState.current = makeDetailVm(makeCustomerDetail());
    deactivateVmState.current = makeDeactivateVm();
  });

  afterEach(() => {
    cleanup?.();
    cleanup = undefined;
    navigateMock.mockReset();
    detailVmState.current = undefined;
    deactivateVmState.current = undefined;
  });

  it('renders customer contact, owner, addresses, status, and audit fields', () => {
    const rendered = renderDetail();
    cleanup = rendered.cleanup;

    expect(rendered.container.textContent).toContain('Acme Ltd');
    expect(rendered.container.textContent).toContain('sales@acme.example');
    expect(rendered.container.textContent).toContain('+1 555 0100');
    expect(rendered.container.textContent).toContain('Ada Lovelace');
    expect(rendered.container.textContent).toContain('Sao Paulo');
    expect(rendered.container.textContent).toContain('Market Street');
    expect(rendered.container.textContent).toContain('Active');
    expect(rendered.container.textContent).toContain('Created');
    expect(rendered.container.textContent).toContain('Updated');
  });

  it('renders edit and deactivate actions for active customers', () => {
    const rendered = renderDetail();
    cleanup = rendered.cleanup;

    expect(rendered.container.textContent).toContain('Edit');
    expect(rendered.container.textContent).toContain('Deactivate');
  });

  it('cancels and confirms deactivation from the confirmation dialog', async () => {
    const deactivateAsync = vi.fn().mockResolvedValue(undefined);
    deactivateVmState.current = makeDeactivateVm({ deactivateAsync });
    const rendered = renderDetail();
    cleanup = rendered.cleanup;

    const deactivateButton = Array.from(rendered.container.querySelectorAll('button')).find(
      (button) => button.textContent.includes('Deactivate'),
    );
    expect(deactivateButton).toBeDefined();

    await clickElement(deactivateButton!);
    expect(rendered.container.textContent).toContain('Deactivate Acme Ltd?');

    const cancelButton = Array.from(rendered.container.querySelectorAll('button')).find(
      (button) => button.textContent === 'Cancel',
    );
    await clickElement(cancelButton!);
    expect(deactivateAsync).not.toHaveBeenCalled();
    expect(rendered.container.textContent).not.toContain('Deactivate Acme Ltd?');

    await clickElement(deactivateButton!);
    const confirmButton = Array.from(rendered.container.querySelectorAll('button')).find(
      (button) => button.textContent === 'Deactivate customer',
    );
    await clickElement(confirmButton!);

    expect(deactivateAsync).toHaveBeenCalledWith(customerId);
    expect(navigateMock).toHaveBeenCalledWith({ to: '/customers' });
  });

  it('does not offer deactivate for inactive customers', () => {
    detailVmState.current = makeDetailVm(makeCustomerDetail({ isActive: false }));
    const rendered = renderDetail();
    cleanup = rendered.cleanup;

    expect(rendered.container.textContent).toContain('Inactive');
    expect(rendered.container.textContent).not.toContain('Deactivate');
  });
});
