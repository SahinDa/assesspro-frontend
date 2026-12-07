import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { transactionService } from '../services/transactionService';
import { transactionKeys } from './transaction.keys';
import { useActiveOrgId } from '@/hooks/useActiveOrgId';
import type {
  OrganizationTransactionResponse,
  StudentTransactionResponse,
} from '../types/transactions.types';

// =====================================================================
// CATEGORY 1: Organization Paid to Platform
// =====================================================================

// 1. Fetch all transactions across ALL organizations (Admin)
export function useAllPlatformTransactionsQuery(options?: {
  enabled?: boolean;
}) {
  return useQuery({
    queryKey: transactionKeys.platformAllList(),
    queryFn: () => transactionService.getAllPlatformTransactions(),
    select: (res): OrganizationTransactionResponse[] => res.data,
    enabled: options?.enabled ?? true,
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

// 2. Fetch all platform transactions for ONE specific organization (Admin & Organization)
export function useOrgPlatformTransactionsQuery(
  adminOrgId?: string,
  options?: { enabled?: boolean },
) {
  const { orgId } = useActiveOrgId(adminOrgId);

  return useQuery({
    queryKey: transactionKeys.platformOrgList(orgId),
    queryFn: () => transactionService.getOrgPlatformTransactions(orgId!),
    select: (res): OrganizationTransactionResponse[] => res.data,
    enabled: Boolean(orgId) && (options?.enabled ?? true),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 2,
  });
}

// 3. Fetch single platform transaction detail for ONE organization (Admin & Organization)
export function useSingleOrgPlatformTransactionQuery(
  transactionId: string,
  adminOrgId?: string,
  options?: { enabled?: boolean },
) {
  const { orgId } = useActiveOrgId(adminOrgId);

  return useQuery({
    queryKey: transactionKeys.platformDetail(orgId ?? '', transactionId),
    queryFn: () =>
      transactionService.getSingleOrgPlatformTransaction(orgId!, transactionId),
    select: (res): OrganizationTransactionResponse => res.data,
    enabled: Boolean(orgId && transactionId) && (options?.enabled ?? true),
    staleTime: 1000 * 60 * 2,
  });
}

// =====================================================================
// CATEGORY 2: Student Transactions (Organization & Student Scoped)
// =====================================================================

// 4. Fetch all student transactions of a particular organization (Admin & Organization)
export function useOrgStudentsTransactionsQuery(
  adminOrgId?: string,
  options?: { enabled?: boolean },
) {
  const { orgId } = useActiveOrgId(adminOrgId);

  return useQuery({
    queryKey: transactionKeys.orgStudentsList({ orgId: orgId ?? '' }),
    queryFn: () =>
      transactionService.getOrgStudentsTransactions({ orgId: orgId! }),
    select: (res): StudentTransactionResponse[] => res.data,
    enabled: Boolean(orgId) && (options?.enabled ?? true),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 2,
  });
}

// 5. Fetch one particular transaction of one student under an organization (Student, Organization & Admin)
export function useStudentSingleTransactionQuery(
  transactionId: string,
  userId?: string,
  adminOrgId?: string,
  options?: { enabled?: boolean },
) {
  const { orgId } = useActiveOrgId(adminOrgId);

  return useQuery({
    queryKey: transactionKeys.studentDetail(transactionId, {
      orgId: orgId ?? '',
      userId,
    }),
    queryFn: () =>
      transactionService.getStudentSingleTransaction(transactionId, {
        orgId: orgId!,
        userId,
      }),
    select: (res): StudentTransactionResponse => res.data,
    enabled: Boolean(orgId && transactionId) && (options?.enabled ?? true),
    staleTime: 1000 * 60 * 2,
  });
}

// 6. Fetch one student's all transactions under an organization (Student, Organization & Admin)
export function useOneStudentTransactionsQuery(
  userId?: string,
  adminOrgId?: string,
  options?: { enabled?: boolean },
) {
  const { orgId } = useActiveOrgId(adminOrgId);

  return useQuery({
    queryKey: transactionKeys.oneStudentList({
      orgId: orgId ?? '',
      userId,
    }),
    queryFn: () =>
      transactionService.getOneStudentTransactions({
        orgId: orgId!,
        userId,
      }),
    select: (res): StudentTransactionResponse[] => res.data,
    enabled: Boolean(orgId) && (options?.enabled ?? true),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 2,
  });
}