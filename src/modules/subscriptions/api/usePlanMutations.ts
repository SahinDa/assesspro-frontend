import { useMutation, useQueryClient } from '@tanstack/react-query';
import { planService } from '../services/planService';
import { planKeys } from './plan.keys';
import type { ApiResponse } from '@/types/api.types';
import type {
  CreateOrganizationPlanInput,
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

export interface UpdateOrganizationPlanVariables {
  params: OrganizationPlanParams;
  input: UpdateOrganizationPlanInput;
}

export function useCreateOrganizationPlan() {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<OrganizationPlanResponse>,
    Error,
    CreateOrganizationPlanInput
  >({
    mutationFn: (payload: CreateOrganizationPlanInput) =>
      planService.createOrganizationPlan(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: planKeys.organizationLists(),
      });
    },
  });
}

export function useUpdateOrganizationPlan() {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<OrganizationPlanResponse>,
    Error,
    UpdateOrganizationPlanVariables
  >({
    mutationFn: ({ params, input }: UpdateOrganizationPlanVariables) =>
      planService.updateOrganizationPlan(params, input),
    onSuccess: (_res, variables) => {
      queryClient.invalidateQueries({
        queryKey: planKeys.organizationLists(),
      });
      queryClient.invalidateQueries({
        queryKey: planKeys.organizationDetails(),
        predicate: (query) => query.queryKey[3] === variables.params.planId,
      });
    },
  });
}

export function useRemoveOrganizationPlan() {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<RemoveOrganizationPlanResponse>,
    Error,
    OrganizationPlanParams
  >({
    mutationFn: (payload: OrganizationPlanParams) =>
      planService.removeOrganizationPlan(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: planKeys.organizationLists(),
      });
    },
  });
}

export interface UpdatePlatformPlanVariables {
  params: PlatformPlanParams;
  input: UpdatePlatformPlanInput;
}

export function useCreatePlatformPlan() {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<PlatformPlanResponse>,
    Error,
    CreatePlatformPlanInput
  >({
    mutationFn: (payload: CreatePlatformPlanInput) =>
      planService.createPlatformPlan(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: planKeys.platformLists(),
      });
    },
  });
}

export function useUpdatePlatformPlan() {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<PlatformPlanResponse>,
    Error,
    UpdatePlatformPlanVariables
  >({
    mutationFn: ({ params, input }: UpdatePlatformPlanVariables) =>
      planService.updatePlatformPlan(params, input),
    onSuccess: (_res, variables) => {
      queryClient.invalidateQueries({
        queryKey: planKeys.platformLists(),
      });
      queryClient.invalidateQueries({
        queryKey: planKeys.platformDetail(variables.params.planId),
      });
    },
  });
}

export function useRemovePlatformPlan() {
  const queryClient = useQueryClient();

  return useMutation<
    ApiResponse<RemovePlatformPlanResponse>,
    Error,
    PlatformPlanParams
  >({
    mutationFn: (payload: PlatformPlanParams) =>
      planService.removePlatformPlan(payload),
    onSuccess: (_res, variables) => {
      queryClient.invalidateQueries({
        queryKey: planKeys.platformLists(),
      });
      queryClient.removeQueries({
        queryKey: planKeys.platformDetail(variables.params.planId),
      });
    },
  });
}