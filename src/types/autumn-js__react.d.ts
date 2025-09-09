declare module 'autumn-js/react' {
  export function useCustomer(): { customer: any; isLoading: boolean; error: any };
  export function usePricingTable(): { open: (id?: string) => void };
}

