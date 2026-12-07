import {
    OrganizationBillingCycle,
    OrganizationSubscriptionFeatureKey,
    PlatformBillingCycle,
    PlatformSubscriptionFeatureKey,
    SupportedCurrency,
    OrgPaymentGateway,
    OrgPaymentMethod,
    OrgTransactionFailureReason,
    OrgTransactionStatus,
    StudentPaymentGateway,
    StudentPaymentMethod,
    StudentTransactionFailureReason,
    StudentTransactionStatus,
  } from '@/config/enums';
  
  // ==========================================
  // 0. Pagination Envelope & Query Params
  // ==========================================
  
  export interface PaginationParams {
    limit?: number;
    offset?: number;
  }
  
  export interface PaginatedResult<T> {
    items: T[];
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  }
  
  // ==========================================
  // 1. Organization Transactions (B2B Platform)
  // ==========================================
  
  export type OrganizationTransactionFeatures = Partial<
    Record<PlatformSubscriptionFeatureKey, number | boolean>
  >;
  
  export interface OrganizationTransactionResponse {
    transaction_id: string;
    organization_id: string;
    plan_id: string;
    plan_name: string;
    billing_cycle: PlatformBillingCycle | number;
    amount: number;
    currency: SupportedCurrency | string;
    payment_method?: OrgPaymentMethod | null;
    payment_gateway: OrgPaymentGateway;
    gateway_order_id?: string | null;
    gateway_transaction_id?: string | null;
    status: OrgTransactionStatus;
    features: OrganizationTransactionFeatures;
    failure_reason?: OrgTransactionFailureReason | null;
    created_at: string;
  }
  
  // ==========================================
  // 2. Student Transactions (B2C Organization)
  // ==========================================
  
  export type StudentTransactionFeatures = Partial<
    Record<OrganizationSubscriptionFeatureKey, number | boolean>
  >;
  
  export interface StudentTransactionResponse {
    transaction_id: string;
    user_id: string;
    organization_id: string;
    plan_name: string;
    plan_id: string;
    billing_cycle: OrganizationBillingCycle | number;
    amount: number;
    currency: SupportedCurrency | string;
    payment_method?: StudentPaymentMethod | null;
    payment_gateway: StudentPaymentGateway;
    gateway_order_id?: string | null;
    gateway_transaction_id?: string | null;
    status: StudentTransactionStatus;
    features: StudentTransactionFeatures;
    failure_reason?: StudentTransactionFailureReason | null;
    created_at: string;
  }
  
  // ==========================================
  // 3. Route Params & Query Params (TransactionsController)
  // ==========================================
  
  // Category 1: Organization Paid to Platform
  export interface OrgPlatformTransactionsParams {
    orgId: string;
  }
  
  export interface SingleOrgPlatformTransactionParams {
    orgId: string;
    transactionId: string;
  }
  
  // Category 2: Student Transactions (Organization & Student Scoped)
  export interface OrgStudentsTransactionsQuery extends PaginationParams {
    orgId: string;
  }
  
  export interface SingleStudentTransactionParams {
    transactionId: string;
  }
  
  export interface SingleStudentTransactionQuery {
    userId?: string;
    orgId: string;
  }
  
  export interface OneStudentTransactionsQuery extends PaginationParams {
    userId?: string;
    orgId: string;
  }
  
  // ==========================================
  // 4. Unified Union Type for Shared UI Components
  // ==========================================
  
  export type TransactionRecord =
    | OrganizationTransactionResponse
    | StudentTransactionResponse;