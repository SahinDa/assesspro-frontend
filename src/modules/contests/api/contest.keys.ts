import type { ContestListParams } from '../types/contest.types';

export const CONTEST_QUERY_KEYS = {
  all: ['contests'] as const,
  lists: () => [...CONTEST_QUERY_KEYS.all, 'list'] as const,
  list: (params: ContestListParams = {}) =>
    [...CONTEST_QUERY_KEYS.lists(), params] as const,
  details: () => [...CONTEST_QUERY_KEYS.all, 'detail'] as const,
  detail: (contestId?: string, orgId?: string) =>
    [...CONTEST_QUERY_KEYS.details(), contestId, orgId].filter(Boolean),
} as const;
