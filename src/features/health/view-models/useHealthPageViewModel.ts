import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { fetchHealth, type Health } from '../model/health.api';

export type HealthState =
  | { status: 'checking' }
  | { status: 'ok'; version: string }
  | { status: 'db-down'; version: string }
  | { status: 'unreachable' };

export interface HealthPageViewModel {
  health: HealthState;
  isRechecking: boolean;
  recheck: () => void;
}

export function useHealthPageViewModel(): HealthPageViewModel {
  const query = useQuery({
    queryKey: ['health'],
    queryFn: ({ signal }) => fetchHealth(signal),
  });

  return {
    health: toHealthState(query),
    isRechecking: query.isFetching && !query.isPending,
    recheck: () => void query.refetch(),
  };
}

function toHealthState(query: UseQueryResult<Health>): HealthState {
  if (query.isPending) return { status: 'checking' };
  if (query.isError) return { status: 'unreachable' };
  const { db, version } = query.data;
  return db === 'ok'
    ? { status: 'ok', version }
    : { status: 'db-down', version };
}
