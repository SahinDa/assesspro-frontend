export const planKeys = {
    all: ['plans'] as const,
  
    // Organization-to-Student Plans
    organization: () => [...planKeys.all, 'organization'] as const,
    organizationLists: () => [...planKeys.organization(), 'list'] as const,
    organizationList: (orgId?: string) =>
      [...planKeys.organizationLists(), { orgId }] as const,
    organizationDetails: () => [...planKeys.organization(), 'detail'] as const,
    organizationDetail: (planId: string, orgId?: string) =>
      [...planKeys.organizationDetails(), planId, { orgId }] as const,

   // Admin-to-Organization (Platform) Plans
  platform: () => [...planKeys.all, 'platform'] as const,
  platformLists: () => [...planKeys.platform(), 'list'] as const,
  platformList: () => [...planKeys.platformLists()] as const,
  platformDetails: () => [...planKeys.platform(), 'detail'] as const,
  platformDetail: (planId: string) =>
    [...planKeys.platformDetails(), planId] as const,
  };