export const SUBSCRIPTION_ENDPOINTS = {
  // --- Platform Plans ---
  CREATE_PLATFORM_PLAN: '/subscription/platform',
  GET_ALL_PLATFORM_PLANS: '/subscription/platform/all',
  GET_PLATFORM_PLAN_BY_ID: (planId: string) =>
    `/subscription/platform/${planId}`,
  UPDATE_PLATFORM_PLAN: (planId: string) =>
    `/subscription/platform/${planId}`,
  REMOVE_PLATFORM_PLAN: (planId: string) =>
    `/subscription/platform/${planId}`,

  // --- Organization Plans ---
  CREATE_ORGANIZATION_PLAN: '/subscription/organization',
  GET_ALL_ORGANIZATION_PLANS: '/subscription/organization/all',
  GET_ORGANIZATION_PLAN_BY_ID: (planId: string) =>
    `/subscription/organization/${planId}`,
  UPDATE_ORGANIZATION_PLAN: (planId: string) =>
    `/subscription/organization/${planId}`,
  REMOVE_ORGANIZATION_PLAN: (planId: string) =>
    `/subscription/organization/${planId}`,
} as const;


export const PAYMENT_ENDPOINTS = {
  // --- Payment & Order Execution ---
  CREATE_ORDER: '/payments/create-order',
  VERIFY_PAYMENT: '/payments/verify-payment',
  MARK_PAYMENT_FAILED: '/payments/mark-failed',
} as const;