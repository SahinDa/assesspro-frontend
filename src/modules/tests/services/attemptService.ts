import { apiClient } from '@/lib/apiClient';
import { TEST_ENDPOINTS } from '../constants/endpoints';
import type {
  StartAttemptPayload,
  StartAttemptResponseData,
  StartContestAttemptPayload,
  StartContestAttemptResponseData,
  SaveProgressPayload,
  SaveProgressResponse,
  SubmitAttemptPayload,
  SubmitAttemptResponse,
  DisconnectAttemptPayload,
  DisconnectAttemptResponse,
  RecordViolationPayload,
  RecordViolationResponse,
} from '../types/attempt.types';
import type { ApiResponse } from '@/types/api.types';

export const attemptService = {
  startAttempt: async (payload: StartAttemptPayload): Promise<ApiResponse<StartAttemptResponseData>> => {
    const res = await apiClient.post<ApiResponse<StartAttemptResponseData>>(
      TEST_ENDPOINTS.START_ATTEMPT,
      payload
    );
    return res.data;
  },
  startContestAttempt: async (payload: StartContestAttemptPayload): Promise<ApiResponse<StartContestAttemptResponseData>> => {
    const res = await apiClient.post<ApiResponse<StartContestAttemptResponseData>>(
      TEST_ENDPOINTS.START_CONTEST_ATTEMPT,
      payload
    );
    return res.data;
  },
  saveProgress: async ({ attemptId, payload }: SaveProgressPayload): Promise<ApiResponse<SaveProgressResponse>> => {
    const res = await apiClient.post<ApiResponse<SaveProgressResponse>>(
      TEST_ENDPOINTS.SAVE_PROGRESS(attemptId),
      payload
    );
    return res.data;
  },
  submitAttempt: async ({ attemptId, payload }: SubmitAttemptPayload): Promise<ApiResponse<SubmitAttemptResponse>> => {
    const res = await apiClient.post<ApiResponse<SubmitAttemptResponse>>(
      TEST_ENDPOINTS.SUBMIT_ATTEMPT(attemptId),
      payload
    );
    return res.data;
  },
  disconnectAttempt: async ({
    attemptId,
    payload,
  }: DisconnectAttemptPayload): Promise<ApiResponse<DisconnectAttemptResponse>> => {
    const url = `https://assesspro-backend-icbw.onrender.com/api/attempts/${attemptId}/disconnect`;

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        credentials: 'include',
        keepalive: true,
      });

      return await res.json();
    } catch (err) {
      console.error('Disconnect failed:', err);
      return {} as any;
    }
  },
  recordViolation: async ({ attemptId, payload }: RecordViolationPayload): Promise<ApiResponse<RecordViolationResponse>> => {
    const res = await apiClient.post<ApiResponse<RecordViolationResponse>>(
      TEST_ENDPOINTS.RECORD_VIOLATION(attemptId),
      payload
    );
    return res.data;
  },

}