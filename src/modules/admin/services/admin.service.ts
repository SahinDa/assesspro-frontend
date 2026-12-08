import { apiClient } from '@/lib/apiClient';
import { ADMIN_ENDPOINTS } from '../constants/endpoints';
import type { ApiResponse } from '@/types/api.types';
import type {
  GetAdminOrganizationsQueryParams,
  GetAdminOrganizationsResponse,
} from '../types/admin.types';

export const adminService = {
  getOrganizations: async (
    params?: GetAdminOrganizationsQueryParams,
  ): Promise<ApiResponse<GetAdminOrganizationsResponse>> => {
    const res = await apiClient.get<ApiResponse<GetAdminOrganizationsResponse>>(
      ADMIN_ENDPOINTS.ADMIN_LIST,
      { params },
    );
    return res.data;
  },
};