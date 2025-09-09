export function useCustomer() {
  return { customer: null, attach: async () => {}, allowed: () => true } as any;
}

export function usePricingTable() {
  return { products: [] } as any;
}

