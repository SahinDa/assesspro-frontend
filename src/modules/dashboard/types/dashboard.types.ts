import { OrgTransactionStatus } from '@/config/enums';

export interface AdminOverviewKpis {
  activeOrgs: number;
  onHoldOrgs: number;
  totalStudents: number;
  newStudentsThisMonth: number;
  monthlyRevenue: number;
  paidTransactionsCount: number;
  completedAttempts: number;
  attemptsThisMonth: number;
}

export type RecentOrgStatus = 'ACTIVE' | 'ON_HOLD';

export interface RecentOrganizationRow {
  orgId: string;
  name: string;
  email: string;
  planName: string;
  status: RecentOrgStatus;
}

export interface RecentTransactionRow {
  id: string;
  payerName: string;
  planName: string;
  amount: number;
  status: OrgTransactionStatus;
  createdAt: string;
}

export interface AdminOverviewResponse {
  kpis: AdminOverviewKpis;
  recentOrgs: RecentOrganizationRow[];
  recentTransactions: RecentTransactionRow[];
}