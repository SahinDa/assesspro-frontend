import { apiClient } from '@/lib/apiClient';
import { DASHBOARD_ENDPOINTS } from '../constants/endpoints';
import type { ApiResponse } from '@/types/api.types';
import type { 
  AdminOverviewResponse,
  OrgOverviewResponse,
  StudentOverviewResponse,
 } from '../types/dashboard.types';

export const dashboardService = {
  getAdminOverview: async (): Promise<ApiResponse<AdminOverviewResponse>> => {
    const res = await apiClient.get<ApiResponse<AdminOverviewResponse>>(
      DASHBOARD_ENDPOINTS.GET_ADMIN_OVERVIEW,
    );
    return res.data;
  },
  getOrgOverview: async (orgId?: string): Promise<ApiResponse<OrgOverviewResponse>> => {
    const res = await apiClient.get<ApiResponse<OrgOverviewResponse>>(
      DASHBOARD_ENDPOINTS.GET_ORG_OVERVIEW,
      { params: orgId ? { orgId } : undefined },
    );
    return res.data;
  },
  getStudentOverview: async (
    orgId: string,
  ): Promise<ApiResponse<StudentOverviewResponse>> => {
    const res = await apiClient.get<ApiResponse<StudentOverviewResponse>>(
      DASHBOARD_ENDPOINTS.GET_STUDENT_OVERVIEW,
      { params: { orgId } },
    );
    return res.data;
  },
};