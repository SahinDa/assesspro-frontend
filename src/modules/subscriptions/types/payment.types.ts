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
  // 1. Order Creation & Payment Verification
  // ==========================================
  
  export interface CreateOrderInput {
    planId: string;
    billingCycle: OrganizationBillingCycle | PlatformBillingCycle | number;
    orgId?:string,
  }
  
  export interface CreateOrderResponse {
    id: string; // Razorpay order_id (e.g., "order_...")
    entity: string;
    amount: number; // In subunits (paise)
    amount_paid: number;
    amount_due: number;
    currency: SupportedCurrency | string;
    receipt?: string | null;
    status: string;
    attempts: number;
    created_at: number;
    key?: string; // Optional if backend returns RAZORPAY_KEY_ID alongside order
  }
  
  export interface VerifyPaymentInput {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }
  
  export interface VerifyPaymentResponse {
    message: string;
  }
  
  export interface MarkPaymentFailedInput {
    gateway_order_id: string;
    error_code?: string;
    error_description?: string;
    error_reason?: string;
  }
  
  export interface MarkPaymentFailedResponse {
    message: string;
  }
  
  // ==========================================
  // 2. Organization Transactions (B2B Platform)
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
  // 3. Student Transactions (B2C Organization)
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
  // 4. Query Params for Transaction History
  // ==========================================
  
  export interface PlatformTransactionParams {
    transactionId: string;
  }
  
  export interface PlatformTransactionQuery {
    orgId?: string;
  }
  
  export interface StudentTransactionParams {
    transactionId: string;
  }
  
  export interface StudentTransactionQuery {
    orgId?: string;
    userId?: string;
  }