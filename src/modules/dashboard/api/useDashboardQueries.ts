import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../services/dashboardServices';
import { dashboardKeys } from './dashboard.keys';
import type { AdminOverviewResponse } from '../types/dashboard.types';

export function useAdminOverviewQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: dashboardKeys.adminOverview(),
    queryFn: () => dashboardService.getAdminOverview(),
    select: (res): AdminOverviewResponse => res.data,
    enabled: options?.enabled ?? true,
    staleTime: 1000 * 60 * 2,
  });
}