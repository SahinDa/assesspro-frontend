import { apiClient } from '@/lib/apiClient';
import { TRANSACTION_ENDPOINTS } from '../constants/endpoints';
import type { ApiResponse } from '@/types/api.types';
import type {
  PaginatedResult,
  PaginationParams,
  OrganizationTransactionResponse,
  StudentTransactionResponse,
  OrgStudentsTransactionsQuery,
  SingleStudentTransactionQuery,
  OneStudentTransactionsQuery,
} from '../types/transactions.types';

export const transactionService = {
  // =====================================================================
  // CATEGORY 1: Organization Paid to Platform
  // =====================================================================

  getAllPlatformTransactions: async (
    params?: PaginationParams,
  ): Promise<ApiResponse<PaginatedResult<OrganizationTransactionResponse>>> => {
    const res = await apiClient.get<
      ApiResponse<PaginatedResult<OrganizationTransactionResponse>>
    >(TRANSACTION_ENDPOINTS.GET_ALL_PLATFORM_TRANSACTIONS, { params });
    return res.data;
  },

  getOrgPlatformTransactions: async (
    orgId: string,
    params?: PaginationParams,
  ): Promise<ApiResponse<PaginatedResult<OrganizationTransactionResponse>>> => {
    const res = await apiClient.get<
      ApiResponse<PaginatedResult<OrganizationTransactionResponse>>
    >(TRANSACTION_ENDPOINTS.GET_ORG_PLATFORM_TRANSACTIONS(orgId), { params });
    return res.data;
  },

  getSingleOrgPlatformTransaction: async (
    orgId: string,
    transactionId: string,
  ): Promise<ApiResponse<OrganizationTransactionResponse>> => {
    const res = await apiClient.get<
      ApiResponse<OrganizationTransactionResponse>
    >(
      TRANSACTION_ENDPOINTS.GET_SINGLE_ORG_PLATFORM_TRANSACTION(
        orgId,
        transactionId,
      ),
    );
    return res.data;
  },

  // =====================================================================
  // CATEGORY 2: Student Transactions (Organization & Student Scoped)
  // =====================================================================

  getOrgStudentsTransactions: async (
    query: OrgStudentsTransactionsQuery,
  ): Promise<ApiResponse<PaginatedResult<StudentTransactionResponse>>> => {
    const res = await apiClient.get<
      ApiResponse<PaginatedResult<StudentTransactionResponse>>
    >(TRANSACTION_ENDPOINTS.GET_ORG_STUDENTS_TRANSACTIONS, { params: query });
    return res.data;
  },

  getStudentSingleTransaction: async (
    transactionId: string,
    query: SingleStudentTransactionQuery,
  ): Promise<ApiResponse<StudentTransactionResponse>> => {
    const res = await apiClient.get<ApiResponse<StudentTransactionResponse>>(
      TRANSACTION_ENDPOINTS.GET_SINGLE_STUDENT_TRANSACTION(transactionId),
      { params: query },
    );
    return res.data;
  },

  getOneStudentTransactions: async (
    query: OneStudentTransactionsQuery,
  ): Promise<ApiResponse<PaginatedResult<StudentTransactionResponse>>> => {
    const res = await apiClient.get<
      ApiResponse<PaginatedResult<StudentTransactionResponse>>
    >(TRANSACTION_ENDPOINTS.GET_ONE_STUDENT_TRANSACTIONS, { params: query });
    return res.data;
  },
};