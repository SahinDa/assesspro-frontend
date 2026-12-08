import type { GetAdminOrganizationsQueryParams } from '../types/admin.types';

export const adminKeys = {
  all: ['admin'] as const,

  organizations: () => [...adminKeys.all, 'organizations'] as const,
  organizationLists: () => [...adminKeys.organizations(), 'list'] as const,
  organizationList: (params?: GetAdminOrganizationsQueryParams) =>
    [...adminKeys.organizationLists(), params] as const,
};