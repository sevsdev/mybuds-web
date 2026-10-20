import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';

export function AppProviders({
  children,
  queryClient,
}: {
  children: ReactNode;
  queryClient?: QueryClient;
}) {
  // One client per app instance (tests pass their own), created once.
  const [client] = useState(() => queryClient ?? new QueryClient());
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
