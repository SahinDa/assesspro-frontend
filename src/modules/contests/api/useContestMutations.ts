import { useMutation, useQueryClient } from '@tanstack/react-query';
import { contestService } from '../services/contestService';
import { CONTEST_QUERY_KEYS } from './contest.keys';
import { useActiveOrgId } from '@/hooks/useActiveOrgId';
import { toast } from 'sonner';
import type {
  ContestMutationResponse,
  CreateContestDto,
  CreateContestResponse,
  UpdateContestPayload,
} from '../types/contest.types';
import type { ApiResponse } from '@/types/api.types';

export function useContestMutations() {
  const queryClient = useQueryClient();
  const { orgId } = useActiveOrgId();

  // Helper to extract clean server error messages
  const showError = (error: any, fallback: string) => {
    const msg = error?.response?.data?.message || error?.message || fallback;
    toast.error(Array.isArray(msg) ? msg[0] : msg);
  };

  // 1. Create a new contest
  const createContest = useMutation<
    ApiResponse<CreateContestResponse>,
    Error,
    Omit<CreateContestDto, 'organization_id'> & { organization_id?: string }
  >({
    mutationFn: (payload) => {
      const activeOrgId = payload.organization_id || orgId;
      if (!activeOrgId) {
        throw new Error('Organization context is missing for creating a contest.');
      }

      return contestService.createContest({
        ...payload,
        organization_id: activeOrgId,
      });
    },
    onSuccess: () => {
      toast.success('Contest created successfully!');
      queryClient.invalidateQueries({ queryKey: CONTEST_QUERY_KEYS.lists() });
    },
    onError: (error) => {
      showError(error, 'Failed to create contest');
    },
  });

  // 2. Update an existing contest
  const updateContest = useMutation<
    ApiResponse<ContestMutationResponse>,
    Error,
    UpdateContestPayload
  >({
    mutationFn: (data) => contestService.updateContest(data),
    onSuccess: (_res, variables) => {
      toast.success('Contest updated successfully!');
      queryClient.invalidateQueries({ queryKey: CONTEST_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({
        queryKey: CONTEST_QUERY_KEYS.detail(variables.contestId),
      });
    },
    onError: (error) => {
      showError(error, 'Failed to update contest');
    },
  });

  // 3. Cancel / soft-delete a contest
  const deleteContest = useMutation<
    ApiResponse<ContestMutationResponse>,
    Error,
    string
  >({
    mutationFn: (contestId) => contestService.deleteContest(contestId),
    onSuccess: (_res, contestId) => {
      toast.success('Contest cancelled successfully!');
      queryClient.invalidateQueries({ queryKey: CONTEST_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({
        queryKey: CONTEST_QUERY_KEYS.detail(contestId),
      });
    },
    onError: (error) => {
      showError(error, 'Failed to cancel contest');
    },
  });

  return {
    createContest,
    updateContest,
    deleteContest,
  };
}