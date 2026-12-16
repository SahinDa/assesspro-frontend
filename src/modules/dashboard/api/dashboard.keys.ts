export const dashboardKeys = {
  all: ['dashboard'] as const,
  adminOverview: () => [...dashboardKeys.all, 'admin-overview'] as const,
  orgOverview: (orgId?: string) =>
    [...dashboardKeys.all, 'org-overview', orgId ?? 'current'] as const,
  studentOverview: (orgId: string) =>
    [...dashboardKeys.all, 'student-overview', orgId] as const,
};