import {
    OrganizationBillingCycle,
    OrganizationSubscriptionFeatureKey,
    SupportedCurrency,
    PlatformBillingCycle,
    PlatformSubscriptionFeatureKey,
  } from '@/config/enums';
  
  export type OrganizationPlanPricing = Partial<
    Record<OrganizationBillingCycle, number>
  >;
  
  export type OrganizationPlanFeatures = Partial<
    Record<OrganizationSubscriptionFeatureKey, number | boolean>
  >;
  
  export interface OrganizationPlanResponse {
    plan_id: string;
    organization_id: string;
    name: string;
    description?: string | null;
    pricing: OrganizationPlanPricing;
    currency: SupportedCurrency | string;
    features: OrganizationPlanFeatures;
    is_active: boolean;
    created_at: string;
    updated_at: string;
  }
  
  export interface CreateOrganizationPlanInput {
    organization_id?: string;
    name: string;
    description?: string;
    pricing: OrganizationPlanPricing;
    currency?: SupportedCurrency | string;
    features: OrganizationPlanFeatures;
  }
  
  export interface OrganizationPlanParams {
    planId: string;
  }
  
  export interface OrganizationPlanQuery {
    orgId?: string;
  }
  export interface UpdateOrganizationPlanInput {
    name?: string;
    description?: string;
    pricing?: OrganizationPlanPricing;
    currency?: SupportedCurrency | string;
    features?: OrganizationPlanFeatures;
  }
  
  export interface RemoveOrganizationPlanResponse {
    message: string;
  }

  
  export type PlatformPlanPricing = Partial<
    Record<PlatformBillingCycle, number>
  >;
  
  export type PlatformPlanFeatures = Partial<
    Record<PlatformSubscriptionFeatureKey, number | boolean>
  >;
  
  export interface PlatformPlanResponse {
    plan_id: string;
    name: string;
    description?: string | null;
    pricing: PlatformPlanPricing;
    currency: SupportedCurrency | string;
    features: PlatformPlanFeatures;
    is_active: boolean;
    created_at: string;
    updated_at: string;
  }
  
  export interface CreatePlatformPlanInput {
    name: string;
    description?: string;
    pricing: PlatformPlanPricing;
    currency?: SupportedCurrency | string;
    features: PlatformPlanFeatures;
  }
  
  export interface PlatformPlanParams {
    planId: string;
  }
  
  export interface UpdatePlatformPlanInput {
    name?: string;
    description?: string;
    pricing?: PlatformPlanPricing;
    currency?: SupportedCurrency | string;
    features?: PlatformPlanFeatures;
  }
  
  export interface RemovePlatformPlanResponse {
    message: string;
  }