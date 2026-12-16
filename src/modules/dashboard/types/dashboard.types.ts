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

  export interface LiveContestBanner {
    contestId: string;
    title: string;
    status: 'LIVE' | 'UPCOMING';
    timeLabel: string;
    durationMinutes: number;
    totalQuestions: number;
    negativeMarking: number;
  }
  
  export interface StudentOverviewKpis {
    orgRank: number | null;
    totalStudents: number;
    topPercentile: number;
    avgAccuracy: number;
    accuracyDelta: number;
    completedSets: number;
    totalAvailableSets: number;
    activeTestsCount: number;
    planName: string;
    quotaUsed: number;
    quotaLimit: number | null;
  }
  
  export interface ActiveTestProgress {
    testId: string;
    testTitle: string;
    completedSets: number;
    totalSets: number;
    avgAccuracy?: number;
    nextSetTitle?: string;
  }
  
  export interface RecommendedTestSet {
    testId: string;
    testTitle: string;
    setId: string;
    setName: string;
    durationMinutes: number;
    totalQuestions: number;
  }
  
  export interface TestAccuracyStat {
    testId: string;
    testTitle: string;
    accuracy: number;
    attemptsCount: number;
  }
  
  export interface RecentResultSummary {
    attemptId: string;
    testId?: string;
    testTitle?: string;
    setId?: string;
    setName: string;
    mode?: 'PRACTICE' | 'CONTEST';
    score: number;
    maxScore: number;
    accuracy: number;
    attemptNumber: number;
    officialRank?: string | null;
    date: string;
  }
  
  export interface StudentOverviewResponse {
    liveTest: LiveContestBanner | null;
    kpis: StudentOverviewKpis;
    tests: ActiveTestProgress[];
    recommendedSets: RecommendedTestSet[];
    testAccuracies: TestAccuracyStat[];
    recentResults: RecentResultSummary[];
  }