import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../services/dashboardServices';
import { dashboardKeys } from './dashboard.keys';
import { useActiveOrgId } from '@/hooks/useActiveOrgId';
import type { AdminOverviewResponse, OrgOverviewResponse } from '../types/dashboard.types';


export function useAdminOverviewQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: dashboardKeys.adminOverview(),
    queryFn: () => dashboardService.getAdminOverview(),
    select: (res): AdminOverviewResponse => res.data,
    enabled: options?.enabled ?? true,
    staleTime: 1000 * 60 * 2,
  });
}

export function useOrgOverviewQuery(
  adminOrgId?: string,
  options?: { enabled?: boolean },
) {
  const { orgId, isAdmin } = useActiveOrgId(adminOrgId);

  return useQuery({
    queryKey: dashboardKeys.orgOverview(orgId),
    queryFn: () => dashboardService.getOrgOverview(orgId),
    select: (res): OrgOverviewResponse => res.data,
    enabled: (options?.enabled ?? true) && (!isAdmin || Boolean(orgId)),
    staleTime: 1000 * 60 * 2,
  });
}