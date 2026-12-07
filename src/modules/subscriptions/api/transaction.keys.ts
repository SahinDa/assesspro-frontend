import type {
  OrgStudentsTransactionsQuery,
  SingleStudentTransactionQuery,
  OneStudentTransactionsQuery,
} from '../types/transactions.types';

export const transactionKeys = {
  all: ['transactions'] as const,

  // =====================================================================
  // CATEGORY 1: Organization Paid to Platform
  // =====================================================================
  platform: () => [...transactionKeys.all, 'platform'] as const,
  platformLists: () => [...transactionKeys.platform(), 'list'] as const,
  platformAllList: () => [...transactionKeys.platformLists(), 'all'] as const,
  platformOrgList: (orgId?: string) =>
    [...transactionKeys.platformLists(), 'organization', { orgId }] as const,

  platformDetails: () => [...transactionKeys.platform(), 'detail'] as const,
  platformDetail: (orgId: string, transactionId: string) =>
    [...transactionKeys.platformDetails(), { orgId }, transactionId] as const,

  // =====================================================================
  // CATEGORY 2: Student Transactions (Organization & Student Scoped)
  // =====================================================================
  student: () => [...transactionKeys.all, 'student'] as const,
  studentLists: () => [...transactionKeys.student(), 'list'] as const,
  orgStudentsList: (query: OrgStudentsTransactionsQuery) =>
    [...transactionKeys.studentLists(), 'organization-students', query] as const,
  oneStudentList: (query: OneStudentTransactionsQuery) =>
    [...transactionKeys.studentLists(), 'single-student', query] as const,

  studentDetails: () => [...transactionKeys.student(), 'detail'] as const,
  studentDetail: (
    transactionId: string,
    query: SingleStudentTransactionQuery,
  ) =>
    [...transactionKeys.studentDetails(), transactionId, query] as const,
};