export interface UseCustomerResult {
  customer: null | Record<string, unknown>;
  isLoading: boolean;
  error: null | Error;
}

export function useCustomer(): UseCustomerResult {
  return { customer: null, isLoading: false, error: null };
}

export function useRefreshCustomer() {
  return { refresh: async () => {} };
}

