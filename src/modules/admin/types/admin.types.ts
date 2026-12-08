import { OrganizationStatus } from '@/config/enums';

// ==========================================
// 1. Admin Organization List Interfaces
// ==========================================

export interface GetAdminOrganizationsQueryParams {
  limit?: number;
  offset?: number;
  search?: string;
  status?: OrganizationStatus | number;
}

export interface AdminOrganizationItem {
  id: string;
  name: string;
  status: OrganizationStatus | number;
  created_at: string;
  updated_at: string;
  owner_id: string;
  owner_email: string;
  owner_name: string;
  profile_pic: string | null;
}

export interface GetAdminOrganizationsResponse {
  data: AdminOrganizationItem[];
  total: number;
  limit: number;
  offset: number;
}