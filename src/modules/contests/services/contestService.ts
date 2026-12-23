import { apiClient } from '@/lib/apiClient';
import { CONTEST_ENDPOINTS } from '../constants/endpoints';
import type {
  ContestDetails,
  ContestListItem,
  ContestListParams,
  ContestMutationResponse,
  CreateContestDto,
  CreateContestResponse,
  UpdateContestPayload,
} from '../types/contest.types';
import type { ApiResponse } from '@/types/api.types';

export const contestService = {
  createContest: async (
    payload: CreateContestDto
  ): Promise<ApiResponse<CreateContestResponse>> => {
    const res = await apiClient.post<ApiResponse<CreateContestResponse>>(
      CONTEST_ENDPOINTS.CREATE,
      payload
    );
    return res.data;
  },

  updateContest: async ({
    contestId,
    payload,
  }: UpdateContestPayload): Promise<ApiResponse<ContestMutationResponse>> => {
    const res = await apiClient.patch<ApiResponse<ContestMutationResponse>>(
      CONTEST_ENDPOINTS.UPDATE(contestId),
      payload
    );
    return res.data;
  },

  getAllContestList: async (
    params: ContestListParams = {}
  ): Promise<ApiResponse<ContestListItem[]>> => {
    const res = await apiClient.get<ApiResponse<ContestListItem[]>>(
      CONTEST_ENDPOINTS.GET_LIST,
      { params }
    );
    return res.data;
  },

  getContest: async (
    contestId: string,
    orgId?: string
  ): Promise<ApiResponse<ContestDetails>> => {
    const res = await apiClient.get<ApiResponse<ContestDetails>>(
      CONTEST_ENDPOINTS.GET_DETAIL(contestId),
      { params: orgId ? { orgId } : undefined }
    );
    return res.data;
  },

  deleteContest: async (
    contestId: string
  ): Promise<ApiResponse<ContestMutationResponse>> => {
    const res = await apiClient.delete<ApiResponse<ContestMutationResponse>>(
      CONTEST_ENDPOINTS.DELETE(contestId)
    );
    return res.data;
  },
};