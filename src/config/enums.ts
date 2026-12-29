// ==========================================
// 1. EXISTING ENUMS & CONST OBJECTS
// ==========================================

export const UserRole = {
  ADMIN: 0,
  ORGANIZATION: 1,
  STUDENT: 2,
  OTHER: 3,
} as const;

// This extracts the type union (0 | 1 | 2 | 3) automatically
export type UserRoleType = typeof UserRole[keyof typeof UserRole];

export const JoinRequestStatus = {
  PENDING: 0,
  REJECTED: 1,
  APPROVED: 2,
} as const;

// Extracts the union type: 0 | 1 | 2
export type JoinRequestStatusType = typeof JoinRequestStatus[keyof typeof JoinRequestStatus]

export const BookmarkType = {
  TEST: 1,
  TEST_SET: 2,
} as const;

export enum BookmarkTarget {
  ORGANIZATION = 1, // Org itself / Org-wide pin
  STUDENT = 2,      // Specifically for a student
}

export type BookmarkTypeEnum = (typeof BookmarkType)[keyof typeof BookmarkType];

export const OrganizationStatus = {
  ON_HOLD: 0,
  ACTIVE: 1,
  DELETED: 2,
} as const;

export type OrganizationStatusEnum =
  (typeof OrganizationStatus)[keyof typeof OrganizationStatus];
  
export enum CorrectAnswer {
  A = 1,
  B = 2,
  C = 3,
  D = 4,
}

export enum NegativeMarkingOption {
  ZERO = 0.0,
  QUARTER = 0.25,
  HALF = 0.5,
  ONE = 1.0,
}

// ==========================================
// 2. SUBSCRIPTIONS & BILLING ENUMS (ADDED)
// ==========================================

export enum SupportedCurrency {
  INR = 'INR',
  USD = 'USD',
  EUR = 'EUR',
}

export enum OrgBillingCycle {
  Monthly = 1,
  Quarterly = 2,
  Yearly = 3,
}

export enum StudentBillingCycle {
  Monthly = 1,
  Quarterly = 2,
  Yearly = 3,
}

export enum PlatformBillingCycle {
  Monthly = 1,
  Quarterly = 2,
  Yearly = 3,
}

export enum OrganizationBillingCycle {
  Monthly = 1,
  Quarterly = 2,
  Yearly = 3,
}

export enum OrgSubscriptionStatus {
  Active = 1,
  Expired = 2,
  Cancelled = 3,
  OnHold = 4,
}

export enum UserSubscriptionStatus {
  Active = 1,
  Expired = 2,
  Cancelled = 3,
  OnHold = 4,
}

export enum OrgPaymentMethod {
  UPI = 1,
  Card = 2,
  NetBanking = 3,
  Wallet = 4,
  Other = 99,
}

export enum StudentPaymentMethod {
  UPI = 1,
  Card = 2,
  NetBanking = 3,
  Wallet = 4,
  Other = 99,
}

export enum OrgPaymentGateway {
  Razorpay = 1,
  Stripe = 2,
  PayPal = 3,
  CashFree = 4,
  Other = 99,
}

export enum StudentPaymentGateway {
  Razorpay = 1,
  Stripe = 2,
  PayPal = 3,
  CashFree = 4,
  Other = 99,
}

export enum OrgTransactionStatus {
  Pending = 1,
  Success = 2,
  Failed = 3,
  Refunded = 4,
}

export enum StudentTransactionStatus {
  Pending = 1,
  Success = 2,
  Failed = 3,
  Cancelled = 4,
}

// ==========================================
// 3. DYNAMIC JSONB FEATURE KEYS (ADDED)
// ==========================================

export enum PlatformSubscriptionFeatureKey {
  MAX_USERS = 'max_users',
  MAX_TESTS = 'max_tests',
  MAX_SETS_PER_TEST = 'max_sets_per_test',
  MAX_QUESTIONS_PER_SET = 'max_questions_per_set',
}

export enum OrganizationSubscriptionFeatureKey {
  MAX_TEST_SETS = 'max_test_sets',
  MAX_REATTEMPTS = 'max_reattempts',
}

export enum PlatformPlanLimit {
  MAX_ACTIVE_PLANS = 3,
}

export enum OrganizationPlanLimit {
  MAX_ACTIVE_PLANS = 3,
}


export enum OwnerType {
  ADMIN = 1,
  ORGANIZATION = 2,
}

export enum TestStatus {
  ON_HOLD = 0,
  ACTIVE = 1,
  DELETED = 2,
}

export enum TestSetStatus {
  ON_HOLD = 0,
  ACTIVE = 1,
  DELETED = 2,
}

export enum QuestionSource {
  MANUAL = 1,
  PDF = 2,
}

export enum AnswerOption {
  A = 1,
  B = 2,
  C = 3,
  D = 4,
}

export enum SubmissionType {
  Manual = 1, // Student clicked the submit button cleanly
  TIMEOUT = 2, // Timer hit 00:00 and auto-submitted
  DISCONNECTED = 3, // Caught tab close or browser close via emergency flush
  SYSTEM_TERMINATED = 4, // Force-submitted by the backend due to exceeding violation limits
  CRON_FORCE_SUBMIT = 5,
}

export enum ViolationType {
  TAB_SWITCH = 1,
  WINDOW_BLUR = 2,
  FULLSCREEN_EXIT = 3,
  CLIPBOARD_COPY = 4,
  CLIPBOARD_PASTE = 5,
  DEV_TOOLS = 6,
}

export const VIOLATION_TITLES: Record<ViolationType, string> = {
  [ViolationType.TAB_SWITCH]: 'Tab Switch Detected',
  [ViolationType.WINDOW_BLUR]: 'Window Focus Lost',
  [ViolationType.FULLSCREEN_EXIT]: 'Fullscreen Mode Exited',
  [ViolationType.CLIPBOARD_COPY]: 'Clipboard Copy Disabled',
  [ViolationType.CLIPBOARD_PASTE]: 'Clipboard Paste Disabled',
  [ViolationType.DEV_TOOLS]: 'Developer Tools Access Attempt',
};

export enum AttemptSortBy {
  LATEST = 'latest',
  OLDEST = 'oldest',
  TOP_SCORE = 'top_score',
  LOWEST_SCORE = 'lowest_score',
}

export enum StudentSearchType {
  ACTIVE = 1,
  PENDING = 2,
  REJECTED = 3,
}

export enum NotificationFilterEnum {
  GLOBAL = 1,
  PERSONAL = 2,
}

export enum OrgTransactionFailureReason {
  InsufficientFunds = 1, // User does not have enough balance
  CardDeclined = 2, // Card rejected by bank
  NetworkError = 3, // Payment network issues
  InvalidAccount = 4, // Bank account or card details incorrect
  PaymentTimeout = 5, // Transaction timed out
  ExceedsLimit = 6, // Transaction exceeds bank/card limit
  CurrencyMismatch = 7, // Payment currency not accepted
  DuplicateTransaction = 8, // Same payment attempted twice
  WalletBalanceLow = 9, // Wallet has insufficient balance
  FraudDetected = 10, // Transaction flagged as suspicious/fraud
  GatewayUnavailable = 11, // Payment gateway down/unavailable
  UserCancelled = 12, // User cancelled the payment
  Other = 99, // Any other unspecified failure
}

export enum StudentTransactionFailureReason {
  InsufficientFunds = 1,
  CardDeclined = 2,
  NetworkError = 3,
  InvalidAccount = 4,
  PaymentTimeout = 5,
  ExceedsLimit = 6,
  CurrencyMismatch = 7,
  DuplicateTransaction = 8,
  WalletBalanceLow = 9,
  FraudDetected = 10,
  GatewayUnavailable = 11,
  UserCancelled = 12,
  Other = 99,
}

export enum ContestStatus {
  DRAFT = 0,     // Org is still creating/editing it; hidden from students
  PUBLISHED = 1, // Visible to students; time decides UPCOMING / LIVE / ENDED
  CANCELLED = 2, // Manually called off by the org
}

export enum AttemptType {
  MOCK = 1,
  CONTEST = 2,
}