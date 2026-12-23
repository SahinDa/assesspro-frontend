import {
    ContestStatus,
    CorrectAnswer,
    NegativeMarkingOption,
    TestSetStatus,
  } from '@/config/enums'
  
  // ---------------------------------------------------------------------------
  // SHARED / NESTED TYPES
  // ---------------------------------------------------------------------------
  export interface AllowedPlanSummary {
    plan_id: string
    name: string
    is_active: boolean
  }
  
  export interface ContestQuestion {
    question_id: string
    set_id: string
    question_text: string
    option_a: string
    option_b: string
    option_c: string
    option_d: string
    correct_answer?: CorrectAnswer // Omitted for STUDENT role
    source?: string
    created_at?: string
    updated_at?: string
  }
  
  export interface CreateQuestionNestedDto {
    question_text: string
    option_a: string
    option_b: string
    option_c: string
    option_d: string
    correct_answer: CorrectAnswer
  }
  
  export interface ContestTestSetListItem {
    set_id: string
    name: string
    description?: string
    total_questions: number
    timer_minutes: number
    positive_marking_value: number
    is_negative_marking: boolean
    negative_score_value?: string // Note: comes from DB decimal as string e.g. "0.25"
  }
  
  export interface ContestTestSetDetails extends ContestTestSetListItem {
    test_id: string | null
    set_number?: number
    status: TestSetStatus
    created_at: string
    updated_at?: string
    questions?: ContestQuestion[]
  }
  
  // ---------------------------------------------------------------------------
  // RESPONSE MODELS
  // ---------------------------------------------------------------------------
  export interface ContestListItem {
    contest_id: string
    organization_id: string
    set_id: string
    start_time: string
    end_time: string
    status: ContestStatus
    allowed_plan_ids: string[]
    allowed_plans: AllowedPlanSummary[]
    created_at: string
    updated_at?: string
    set: ContestTestSetListItem
  }
  
  export interface ContestDetails {
    contest_id: string
    organization_id: string
    set_id: string
    start_time: string
    end_time: string
    status: ContestStatus
    allowed_plan_ids: string[]
    allowed_plans: AllowedPlanSummary[]
    created_at: string
    updated_at?: string
    set: ContestTestSetDetails
  }
  
  // ---------------------------------------------------------------------------
  // QUERY PARAMS
  // ---------------------------------------------------------------------------
  export interface ContestListParams {
    offset?: number
    limit?: number
    orgId?: string
    status?: ContestStatus
  }
  
  // ---------------------------------------------------------------------------
  // MUTATION DTOs & PAYLOADS
  // ---------------------------------------------------------------------------
  export interface CreateContestDto {
    organization_id: string
    name: string
    description?: string
    total_questions: number
    timer_minutes: number
    positive_marking_value?: number
    is_negative_marking?: boolean
    negative_score_value?: NegativeMarkingOption
    start_time: string
    end_time: string
    questions?: CreateQuestionNestedDto[]
    allowed_plan_ids?: string[]
  }
  
  export interface UpdateContestDto extends Partial<CreateContestDto> {
    status?: ContestStatus
  }
  
  export interface UpdateContestPayload {
    contestId: string
    payload: UpdateContestDto
  }
  
  // ---------------------------------------------------------------------------
  // MUTATION RESPONSES
  // ---------------------------------------------------------------------------
  export interface CreateContestResponse extends Omit<ContestDetails, 'allowed_plans'> {
    allowed_plans?: AllowedPlanSummary[]
  }
  
  export interface ContestMutationResponse {
    success: boolean
    message: string
  }