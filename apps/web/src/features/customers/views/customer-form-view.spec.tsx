import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { CustomerModel } from '../model/customer.types';
import { customersApi } from '../services/customers-api';
import { CustomerFormView } from './customer-form-view';

type OwnerOptionsVm = {
  error: Error | null;
  isError: boolean;
  isLoading: boolean;
  options: CustomerModel['OwnerOption'][];
};

const ownerId = '22d9f721-ef4c-44fb-b106-927e7db8348d';
const customerId = 'd3d77ead-0f4f-404d-9c34-23df7777cb16';
const addressId = 'f85f959a-0d77-4ec6-8a68-0bb2321663b7';
const ownerOption = {
  id: ownerId,
  name: 'Ada Lovelace',
  email: 'ada@example.com',
};

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

const ownerOptionsState = vi.hoisted<{ current: OwnerOptionsVm }>(() => ({
  current: {
    error: null,
    isError: false,
    isLoading: false,
    options: [],
  },
}));

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children }: { children: React.ReactNode }) => <a href="/customers">{children}</a>,
}));

vi.mock('@/components/ui/combobox', async () => {
  const React = await import('react');
  type ComboboxContextValue = {
    items: CustomerModel['OwnerOption'][];
    onInputValueChange: (value: string) => void;
    onValueChange: (value: CustomerModel['OwnerOption'] | null) => void;
  };
  const ComboboxContext = React.createContext<ComboboxContextValue | null>(null);

  function Combobox(props: {
    children: React.ReactNode;
    items: CustomerModel['OwnerOption'][];
    onInputValueChange: (value: string) => void;
    onValueChange: (value: CustomerModel['OwnerOption'] | null) => void;
  }) {
    return (
      <ComboboxContext.Provider
        value={{
          items: props.items,
          onInputValueChange: props.onInputValueChange,
          onValueChange: props.onValueChange,
        }}
      >
        <div>{props.children}</div>
      </ComboboxContext.Provider>
    );
  }

  function ComboboxInput(
    props: React.ComponentProps<'input'> & {
      showClear?: boolean;
      showTrigger?: boolean;
    },
  ) {
    const { showClear, showTrigger, ...inputProps } = props;
    const context = React.useContext(ComboboxContext);
    void showClear;
    void showTrigger;

    return (
      <input
        {...inputProps}
        onChange={(event) => {
          inputProps.onChange?.(event);
          context?.onInputValueChange(event.currentTarget.value);
        }}
      />
    );
  }

  function ComboboxEmpty(props: { children: React.ReactNode }) {
    const context = React.useContext(ComboboxContext);

    return context?.items.length === 0 ? <p>{props.children}</p> : null;
  }

  function ComboboxList(props: {
    children: (owner: CustomerModel['OwnerOption'], index: number) => React.ReactNode;
  }) {
    const context = React.useContext(ComboboxContext);

    return (
      <div>
        {context?.items.map((owner, index) => (
          <div key={owner.id}>{props.children(owner, index)}</div>
        ))}
      </div>
    );
  }

  function ComboboxItem(props: { children: React.ReactNode; value: CustomerModel['OwnerOption'] }) {
    const context = React.useContext(ComboboxContext);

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
    Combobox,
    ComboboxContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
  };
});

vi.mock('../services/customers-api', () => ({
  customersApi: {
    createCustomer: vi.fn(),
    updateCustomer: vi.fn(),
  },
}));

vi.mock('../view-model/use-owner-options-view-model', () => ({
  useOwnerOptionsViewModel: () => ownerOptionsState.current,
}));

function makeCustomerDetail(): CustomerModel['Detail'] {
  return {
    id: customerId,
    name: 'Acme Ltd',
    email: 'sales@acme.example',
    phone: '+1 555 0100',
    owner: ownerOption,
    avatarUrl: null,
    linkedInUrl: null,
    instagramUrl: null,
    website: 'https://acme.example',
    contact: 'Billing contact is Morgan.',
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
        complement: null,
      },
    ],
    createdAt: '2026-04-25T13:00:00.000Z',
    updatedAt: '2026-04-25T13:00:00.000Z',
  };
}

function renderForm(props: Partial<React.ComponentProps<typeof CustomerFormView>> = {}) {
  const queryClient = new QueryClient({
    defaultOptions: {
      mutations: { retry: false },
      queries: { retry: false },
    },
  });
  const container = document.createElement('div');
  const root: Root = createRoot(container);
  document.body.append(container);

  act(() => {
    root.render(
      <QueryClientProvider client={queryClient}>
        <CustomerFormView mode="create" {...props} />
      </QueryClientProvider>,
    );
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

function getInput(container: HTMLElement, id: string): HTMLInputElement {
  const input = container.querySelector<HTMLInputElement>(`#${id}`);

  if (input === null) {
    throw new Error(`Input #${id} was not found`);
  }

  return input;
}

function getNamedInput(container: HTMLElement, name: string): HTMLInputElement {
  const input = container.querySelector<HTMLInputElement>(`input[name="${name}"]`);

  if (input === null) {
    throw new Error(`Input [name="${name}"] was not found`);
  }

  return input;
}

function setInputValue(input: HTMLInputElement | HTMLTextAreaElement, value: string) {
  const descriptor = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), 'value');

  descriptor?.set?.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

async function clickElement(element: Element) {
  await act(async () => {
    element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    await Promise.resolve();
    await Promise.resolve();
  });
}

async function waitForText(container: HTMLElement, text: string) {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    if (container.textContent.includes(text)) {
      return;
    }

    await act(async () => {
      await new Promise((resolve) => window.setTimeout(resolve, 0));
    });
  }

  throw new Error(`Text "${text}" was not found`);
}

let cleanup: (() => void) | undefined;

describe('CustomerFormView', () => {
  afterEach(() => {
    cleanup?.();
    cleanup = undefined;
    vi.clearAllMocks();
    ownerOptionsState.current = {
      error: null,
      isError: false,
      isLoading: false,
      options: [],
    };
  });

  it('validates required customer fields and required address fields', async () => {
    const rendered = renderForm();
    cleanup = rendered.cleanup;

    await clickElement(
      rendered.container.querySelector<HTMLButtonElement>('button[type="submit"]')!,
    );
    await waitForText(rendered.container, 'Name is required');
    await waitForText(rendered.container, 'Use a valid email');
    await waitForText(rendered.container, 'Select an owner');

    await clickElement(
      rendered.container.querySelector<HTMLButtonElement>('button[type="button"]')!,
    );
    await clickElement(
      rendered.container.querySelector<HTMLButtonElement>('button[type="submit"]')!,
    );

    await waitForText(rendered.container, 'City is required');
    await waitForText(rendered.container, 'State is required');
  });

  it('shows owner loading, empty, error, and selection states', async () => {
    ownerOptionsState.current = {
      error: null,
      isError: false,
      isLoading: true,
      options: [],
    };
    const rendered = renderForm();
    cleanup = rendered.cleanup;

    expect(rendered.container.textContent).toContain('Loading owners...');

    ownerOptionsState.current = {
      error: null,
      isError: false,
      isLoading: false,
      options: [],
    };
    cleanup();
    const emptyRendered = renderForm();
    cleanup = emptyRendered.cleanup;
    expect(emptyRendered.container.textContent).toContain('No owners found');

    ownerOptionsState.current = {
      error: new Error('Owners unavailable'),
      isError: true,
      isLoading: false,
      options: [],
    };
    cleanup();
    const errorRendered = renderForm();
    cleanup = errorRendered.cleanup;
    expect(errorRendered.container.textContent).toContain('Owners unavailable');

    ownerOptionsState.current = {
      error: null,
      isError: false,
      isLoading: false,
      options: [ownerOption],
    };
    cleanup();
    const selectionRendered = renderForm();
    cleanup = selectionRendered.cleanup;
    await clickElement(selectionRendered.container.querySelector<HTMLButtonElement>('button')!);
    expect(
      selectionRendered.container.querySelector<HTMLInputElement>('input[name="ownerId"]'),
    ).toHaveProperty('value', ownerId);
  });

  it('adds and removes address fields', async () => {
    const rendered = renderForm();
    cleanup = rendered.cleanup;

    await clickElement(
      rendered.container.querySelector<HTMLButtonElement>('button[type="button"]')!,
    );
    expect(rendered.container.textContent).toContain('Address 1');

    const removeButton = Array.from(rendered.container.querySelectorAll('button')).find((button) =>
      button.textContent.includes('Remove'),
    );

    expect(removeButton).toBeDefined();
    await clickElement(removeButton!);
    expect(rendered.container.textContent).toContain('No addresses added');
  });

  it('submits normalized customer payload with owner and addresses', async () => {
    ownerOptionsState.current = {
      error: null,
      isError: false,
      isLoading: false,
      options: [ownerOption],
    };
    vi.mocked(customersApi.createCustomer).mockResolvedValue(makeCustomerDetail());
    const onSaved = vi.fn();
    const rendered = renderForm({ onSaved });
    cleanup = rendered.cleanup;

    setInputValue(getInput(rendered.container, 'customer-name'), ' Acme Ltd ');
    setInputValue(getInput(rendered.container, 'customer-email'), 'SALES@ACME.EXAMPLE');
    setInputValue(getInput(rendered.container, 'customer-website'), 'https://acme.example');
    await clickElement(rendered.container.querySelector<HTMLButtonElement>('button')!);
    await clickElement(
      rendered.container.querySelectorAll<HTMLButtonElement>('button[type="button"]')[1]!,
    );
    setInputValue(getNamedInput(rendered.container, 'addresses.0.city'), ' Sao Paulo ');
    setInputValue(getNamedInput(rendered.container, 'addresses.0.state'), ' SP ');

    await clickElement(
      rendered.container.querySelector<HTMLButtonElement>('button[type="submit"]')!,
    );
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(vi.mocked(customersApi.createCustomer)).toHaveBeenCalledWith(
      expect.objectContaining({
        addresses: [expect.objectContaining({ city: 'Sao Paulo', state: 'SP' })],
        email: 'sales@acme.example',
        name: 'Acme Ltd',
        ownerId,
        website: 'https://acme.example',
      }),
    );
    expect(onSaved).toHaveBeenCalledWith(expect.objectContaining({ id: customerId }));
  });
});
