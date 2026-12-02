import { apiClient } from '@/lib/apiClient';
import { SUBSCRIPTION_ENDPOINTS } from '../constants/endpoints';
import type { ApiResponse } from '@/types/api.types';
import type {
  CreateOrganizationPlanInput,
  OrganizationPlanQuery,
  OrganizationPlanParams,
  OrganizationPlanResponse,
  RemoveOrganizationPlanResponse,
  UpdateOrganizationPlanInput,
  CreatePlatformPlanInput,
  PlatformPlanParams,
  PlatformPlanResponse,
  RemovePlatformPlanResponse,
  UpdatePlatformPlanInput,
} from '../types/subscription.types';

export const planService = {
  createOrganizationPlan: async (
    input: CreateOrganizationPlanInput,
  ): Promise<ApiResponse<OrganizationPlanResponse>> => {
    const res = await apiClient.post<ApiResponse<OrganizationPlanResponse>>(
      SUBSCRIPTION_ENDPOINTS.CREATE_ORGANIZATION_PLAN,
      input,
    );
    return res.data;
  },

  getAllOrganizationPlans: async (params?:OrganizationPlanQuery ): Promise<
    ApiResponse<OrganizationPlanResponse[]>
  > => {
    const res = await apiClient.get<ApiResponse<OrganizationPlanResponse[]>>(
      SUBSCRIPTION_ENDPOINTS.GET_ALL_ORGANIZATION_PLANS,
     {params}
    );
    return res.data;
  },

  getOrganizationPlanById: async (
    params: OrganizationPlanParams,
    query?:OrganizationPlanQuery ,
  ): Promise<ApiResponse<OrganizationPlanResponse>> => {
    const res = await apiClient.get<ApiResponse<OrganizationPlanResponse>>(
      SUBSCRIPTION_ENDPOINTS.GET_ORGANIZATION_PLAN_BY_ID(params.planId),
      {params:query}
    );
    return res.data;
  },

  updateOrganizationPlan: async (
    params: OrganizationPlanParams,
    input: UpdateOrganizationPlanInput,
  ): Promise<ApiResponse<OrganizationPlanResponse>> => {
    const res = await apiClient.patch<ApiResponse<OrganizationPlanResponse>>(
      SUBSCRIPTION_ENDPOINTS.UPDATE_ORGANIZATION_PLAN(params.planId),
      input,
    );
    return res.data;
  },

  removeOrganizationPlan: async (
    params: OrganizationPlanParams,
  ): Promise<ApiResponse<RemoveOrganizationPlanResponse>> => {
    const res = await apiClient.delete<
      ApiResponse<RemoveOrganizationPlanResponse>
    >(SUBSCRIPTION_ENDPOINTS.REMOVE_ORGANIZATION_PLAN(params.planId));
    return res.data;
  },
  // --- Platform Plans ---
  createPlatformPlan: async (
    input: CreatePlatformPlanInput,
  ): Promise<ApiResponse<PlatformPlanResponse>> => {
    const res = await apiClient.post<ApiResponse<PlatformPlanResponse>>(
      SUBSCRIPTION_ENDPOINTS.CREATE_PLATFORM_PLAN,
      input,
    );
    return res.data;
  },

  getAllPlatformPlans: async (): Promise<ApiResponse<PlatformPlanResponse[]>> => {
    const res = await apiClient.get<ApiResponse<PlatformPlanResponse[]>>(
      SUBSCRIPTION_ENDPOINTS.GET_ALL_PLATFORM_PLANS,
    );
    return res.data;
  },

  getPlatformPlanById: async (
    params: PlatformPlanParams,
  ): Promise<ApiResponse<PlatformPlanResponse>> => {
    const res = await apiClient.get<ApiResponse<PlatformPlanResponse>>(
      SUBSCRIPTION_ENDPOINTS.GET_PLATFORM_PLAN_BY_ID(params.planId),
    );
    return res.data;
  },

  updatePlatformPlan: async (
    params: PlatformPlanParams,
    input: UpdatePlatformPlanInput,
  ): Promise<ApiResponse<PlatformPlanResponse>> => {
    const res = await apiClient.patch<ApiResponse<PlatformPlanResponse>>(
      SUBSCRIPTION_ENDPOINTS.UPDATE_PLATFORM_PLAN(params.planId),
      input,
    );
    return res.data;
  },

  removePlatformPlan: async (
    params: PlatformPlanParams,
  ): Promise<ApiResponse<RemovePlatformPlanResponse>> => {
    const res = await apiClient.delete<
      ApiResponse<RemovePlatformPlanResponse>
    >(SUBSCRIPTION_ENDPOINTS.REMOVE_PLATFORM_PLAN(params.planId));
    return res.data;
  },
};