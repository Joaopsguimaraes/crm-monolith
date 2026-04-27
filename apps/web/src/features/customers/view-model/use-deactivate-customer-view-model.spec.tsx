import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { customerQueryKeys } from '../services/customer-query-keys';
import { customersApi } from '../services/customers-api';
import { useDeactivateCustomerViewModel } from './use-deactivate-customer-view-model';

vi.mock('../services/customers-api', () => ({
  customersApi: {
    deactivateCustomer: vi.fn().mockResolvedValue(undefined),
  },
}));

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

const customerId = 'd3d77ead-0f4f-404d-9c34-23df7777cb16';

function DeactivateHarness() {
  const viewModel = useDeactivateCustomerViewModel();

  return (
    <button
      type="button"
      onClick={() => {
        void viewModel.deactivateAsync(customerId);
      }}
    >
      Deactivate
    </button>
  );
}

describe('useDeactivateCustomerViewModel', () => {
  let container: HTMLDivElement | undefined;
  let root: Root | undefined;

  afterEach(() => {
    vi.clearAllMocks();
    act(() => {
      root?.unmount();
    });
    container?.remove();
    root = undefined;
    container = undefined;
  });

  it('deactivates a customer and invalidates list and detail query keys', async () => {
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');

    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);

    act(() => {
      root?.render(
        <QueryClientProvider client={queryClient}>
          <DeactivateHarness />
        </QueryClientProvider>,
      );
    });

    await act(async () => {
      container?.querySelector('button')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(vi.mocked(customersApi.deactivateCustomer).mock.calls[0]?.[0]).toBe(customerId);
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: customerQueryKeys.lists() });
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: customerQueryKeys.detail(customerId),
    });
  });
});
