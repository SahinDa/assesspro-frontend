import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { adminService } from '../services/admin.service';
import { adminKeys } from './admin.keys';
import type {
  GetAdminOrganizationsQueryParams,
  GetAdminOrganizationsResponse,
} from '../types/admin.types';

/**
 * Fetch paginated, searchable, and status-filtered organizations for superadmin view.
 */
export function useAdminOrganizations(
  params: GetAdminOrganizationsQueryParams = { offset: 0, limit: 10 },
) {
  return useQuery({
    queryKey: adminKeys.organizationList(params),
    queryFn: () => adminService.getOrganizations(params),
    select: (res): GetAdminOrganizationsResponse => res.data,
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}