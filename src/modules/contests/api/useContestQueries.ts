import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { contestService } from '../services/contestService';
import { CONTEST_QUERY_KEYS } from './contest.keys';
import { useActiveOrgId } from '@/hooks/useActiveOrgId';
import type {
  ContestListParams,
  ContestListItem,
  ContestDetails,
} from '../types/contest.types';

/**
 * Fetch paginated list of contests scoped to the active organization.
 */
export function useContestList(
  params: Omit<ContestListParams, 'orgId'> = { offset: 0, limit: 10 },
  adminOrgId?: string,
) {
  const { orgId } = useActiveOrgId(adminOrgId);
  const queryParams: ContestListParams = { ...params, orgId };

  return useQuery({
    queryKey: CONTEST_QUERY_KEYS.list(queryParams),
    queryFn: () => contestService.getAllContestList(queryParams),
    select: (res): ContestListItem[] => res.data,
    enabled: Boolean(orgId),
    placeholderData: keepPreviousData,
  });
}

/**
 * Fetch full details of a single contest by its contestId.
 */
export function useContestDetail(contestId: string, adminOrgId?: string) {
  const { orgId } = useActiveOrgId(adminOrgId);

  return useQuery({
    queryKey: CONTEST_QUERY_KEYS.detail(contestId, orgId),
    queryFn: () => contestService.getContest(contestId, orgId),
    select: (res): ContestDetails => res.data,
    enabled: Boolean(orgId) && Boolean(contestId),
  });
}