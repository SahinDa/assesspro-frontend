export const dashboardKeys = {
    all: ['dashboard'] as const,
    adminOverview: () => [...dashboardKeys.all, 'admin-overview'] as const,
  };