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


export interface OrgOverviewKpis {
    usedSeats: number;
    totalSeats: number;
    publishedTestSets: number;
    activeModulesCount: number;
    cohortAvgScore: number;
    cohortScoreDelta: number;
    planName: string;
    renewsInDays: number;
  }
  
  export interface OrgActiveModuleItem {
    id: string;
    title: string;
    testSetsCount: number;
    submissionsCount: number;
    avgScorePercent: number;
  }
  
  export interface OrgAtRiskStudentItem {
    id: string;
    studentId: string;
    name: string;
    testTitle: string;
    scorePercent: number;
  }
  
  export interface OrgLiveAttemptItem {
    id: string;
    studentName: string;
    testTitle: string;
    isFirstAttempt: boolean;
    attemptNumber: number;
    score: number;
    maxScore: number;
    submittedAgo: string;
  }
  
  export interface OrgOverviewResponse {
    kpis: OrgOverviewKpis;
    activeModules: OrgActiveModuleItem[];
    atRiskStudents: OrgAtRiskStudentItem[];
    liveAttempts: OrgLiveAttemptItem[];
  }