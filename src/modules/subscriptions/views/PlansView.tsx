import { useState } from 'react'
import { toast } from 'sonner'
import { Plus, Sparkles, Layers, ShieldCheck, AlertCircle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'

import {
  PlatformPlanLimit,
  OrganizationPlanLimit,
} from '@/config/enums'

import PlanCard from '../components/PlanCard'
import PlanFormDialog from '../components/PlanFormDialog'
import CheckoutDialog from '../components/CheckoutDialog'
import {
  useOrganizationPlansQuery,
  usePlatformPlansQuery,
} from '../api/usePlanQueries'
import {
  useCreateOrganizationPlan,
  useUpdateOrganizationPlan,
  useRemoveOrganizationPlan,
  useCreatePlatformPlan,
  useUpdatePlatformPlan,
  useRemovePlatformPlan,
} from '../api/usePlanMutations'
import type {
  CreateOrganizationPlanInput,
  UpdateOrganizationPlanInput,
  CreatePlatformPlanInput,
  UpdatePlatformPlanInput,
} from '../types/subscription.types'
import {
  UserRole,
  type UserRoleType,
  type PlatformPlanEntity,
  type OrganizationPlanEntity,
} from '../utils/subscriptionValidation'

interface PlansViewProps {
  userRole?: UserRoleType
  currentOrgId?: string | null
}

export default function PlansView({
  userRole = UserRole.ORGANIZATION,
  currentOrgId,
}: PlansViewProps) {
  // Plan state
  const {
    data: orgPlans = [],
    isLoading: isLoadingOrgPlans,
    isError: isOrgPlansError,
    error: orgPlansError,
  } = useOrganizationPlansQuery(
    currentOrgId ?? undefined,
    {
      enabled: userRole !== UserRole.ADMIN,
    })

  const createOrgPlanMutation = useCreateOrganizationPlan()
  const updateOrgPlanMutation = useUpdateOrganizationPlan()
  const removeOrgPlanMutation = useRemoveOrganizationPlan()

  const {
    data: platformPlans = [],
    isLoading: isLoadingPlatformPlans,
    isError: isPlatformPlansError,
    error: platformPlansError,
  } = usePlatformPlansQuery({
    enabled: userRole !== UserRole.STUDENT,
  })

  const createPlatformPlanMutation = useCreatePlatformPlan()
  const updatePlatformPlanMutation = useUpdatePlatformPlan()
  const removePlatformPlanMutation = useRemovePlatformPlan()

  // Plan creation / editing modal state
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingPlan, setEditingPlan] = useState<PlatformPlanEntity | OrganizationPlanEntity | null>(null)

  // Checkout modal state
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const [selectedPlanForCheckout, setSelectedPlanForCheckout] = useState<
    PlatformPlanEntity | OrganizationPlanEntity | null
  >(null)
  const [selectedBillingCycle, setSelectedBillingCycle] = useState<number>(1)

  // Tier quota limits
  const maxPlatformPlans = PlatformPlanLimit.MAX_ACTIVE_PLANS
  const maxOrgPlans = OrganizationPlanLimit.MAX_ACTIVE_PLANS

  const activePlatformPlansCount = platformPlans.filter((p) => p.is_active).length
  const activeOrgPlansCount = orgPlans.filter((p) => p.is_active).length

  const isPlatformLimitReached = activePlatformPlansCount >= maxPlatformPlans
  const isOrgLimitReached = activeOrgPlansCount >= maxOrgPlans

  // Actions
  const handleCreatePlan = () => {
    setEditingPlan(null)
    setIsFormOpen(true)
  }

  const handleEditPlan = (plan: PlatformPlanEntity | OrganizationPlanEntity) => {
    setEditingPlan(plan)
    setIsFormOpen(true)
  }

  const handleDeletePlan = (planId: string) => {
    if (userRole === UserRole.ADMIN) {
      removePlatformPlanMutation.mutate(
        { planId },
        {
          onSuccess: (res) => {
            toast.success(res.data?.message || res.message || 'Platform plan removed successfully')
          },
          onError: (err) => {
            toast.error(err.message || 'Failed to remove platform plan')
          },
        }
      )
    } else {
      removeOrgPlanMutation.mutate(
        { planId },
        {
          onSuccess: (res) => {
            toast.success(res.data?.message || res.message || 'Student plan removed successfully')
          },
          onError: (err) => {
            toast.error(err.message || 'Failed to remove student plan')
          },
        }
      )
    }
  }

  const handleSelectPlan = (plan: PlatformPlanEntity | OrganizationPlanEntity, cycle: number) => {
    setSelectedPlanForCheckout(plan)
    setSelectedBillingCycle(cycle)
    setIsCheckoutOpen(true)
  }

  const handleSavePlan = (formData: any) => {
    if (userRole === UserRole.ADMIN) {
      if (editingPlan) {
        const input: UpdatePlatformPlanInput = {
          name: formData.name,
          description: formData.description || undefined,
          pricing: formData.pricing,
          currency: formData.currency,
          features: formData.features,
        }

        updatePlatformPlanMutation.mutate(
          {
            params: { planId: editingPlan.plan_id },
            input,
          },
          {
            onSuccess: (res) => {
              toast.success(res.message || 'Platform plan updated successfully')
              setEditingPlan(null)
              setIsFormOpen(false)
            },
            onError: (err) => {
              toast.error(err.message || 'Failed to update platform plan')
            },
          }
        )
      } else {
        const payload: CreatePlatformPlanInput = {
          name: formData.name,
          description: formData.description || undefined,
          pricing: formData.pricing,
          currency: formData.currency,
          features: formData.features,
        }

        createPlatformPlanMutation.mutate(payload, {
          onSuccess: (res) => {
            toast.success(res.message || 'Platform plan created successfully')
            setIsFormOpen(false)
          },
          onError: (err) => {
            toast.error(err.message || 'Failed to create platform plan')
          },
        })
      }
    } else {
      if (editingPlan) {
        const input: UpdateOrganizationPlanInput = {
          name: formData.name,
          description: formData.description || undefined,
          pricing: formData.pricing,
          currency: formData.currency,
          features: formData.features,
        }

        updateOrgPlanMutation.mutate(
          {
            params: { planId: editingPlan.plan_id },
            input,
          },
          {
            onSuccess: (res) => {
              toast.success(res.message || 'Student plan updated successfully')
              setEditingPlan(null)
              setIsFormOpen(false)
            },
            onError: (err) => {
              toast.error(err.message || 'Failed to update student plan')
            },
          }
        )
      } else {
        const payload: CreateOrganizationPlanInput = {
          name: formData.name,
          description: formData.description || undefined,
          pricing: formData.pricing,
          currency: formData.currency,
          features: formData.features,
        }

        createOrgPlanMutation.mutate(payload, {
          onSuccess: (res) => {
            toast.success(res.message || 'Student plan created successfully')
            setIsFormOpen(false)
          },
          onError: (err) => {
            toast.error(err.message || 'Failed to create student plan')
          },
        })
      }
    }
  }

  return (
    <main className="w-full max-w-6xl mx-auto space-y-8 pb-24 px-2 sm:px-0">
      {/* Header Banner */}
      <header className="relative overflow-hidden rounded-3xl border border-border/70 bg-gradient-to-br from-card via-card to-indigo-950/10 p-6 sm:p-8 shadow-xs">
        <div className="absolute -top-16 -right-16 h-48 w-48 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-[11px] font-bold tracking-wide uppercase">
              {userRole === UserRole.ADMIN ? (
                <>
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Platform Governance</span>
                </>
              ) : userRole === UserRole.ORGANIZATION ? (
                <>
                  <Layers className="h-3.5 w-3.5" />
                  <span>Institute Billing & Tiers</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Student Membership</span>
                </>
              )}
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
                {userRole === UserRole.ADMIN
                  ? 'Subscription Architecture'
                  : userRole === UserRole.ORGANIZATION
                    ? 'Plans & Student Monetization'
                    : 'Access Passes & Subscriptions'}
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 leading-relaxed">
                {userRole === UserRole.ADMIN
                  ? 'Manage global B2B subscription tiers, set resource allocations, and define standard feature quotas.'
                  : userRole === UserRole.ORGANIZATION
                    ? 'Scale your academy testing capacity and configure customizable access tiers for enrolled students.'
                    : 'Unlock verified mock tests, unlimited drill reattempts, and comprehensive analytics.'}
              </p>
            </div>

            {userRole !== UserRole.STUDENT && (
              <div className="flex items-center gap-2 pt-1 text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">Active Tiers:</span>
                <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold bg-muted/60 px-2 py-0.5 rounded-md border border-border/60">
                  <span
                    className={
                      userRole === UserRole.ADMIN
                        ? isPlatformLimitReached
                          ? 'text-amber-600'
                          : 'text-indigo-600'
                        : isOrgLimitReached
                          ? 'text-amber-600'
                          : 'text-indigo-600'
                    }
                  >
                    {userRole === UserRole.ADMIN ? activePlatformPlansCount : activeOrgPlansCount}
                  </span>
                  <span className="text-muted-foreground">/</span>
                  <span>{userRole === UserRole.ADMIN ? maxPlatformPlans : maxOrgPlans} Max</span>
                </div>
              </div>
            )}
          </div>

          {userRole === UserRole.ADMIN && (
            <div className="shrink-0 flex items-center">
              <Button
                onClick={handleCreatePlan}
                disabled={isPlatformLimitReached || createPlatformPlanMutation.isPending}
                className="h-10 px-4 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white gap-2 shadow-xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                <Plus className="h-4 w-4" />
                <span>New Platform Plan</span>
              </Button>
            </div>
          )}
        </div>
      </header>

      <Separator />

      {/* 1. Super Admin View */}
      {userRole === UserRole.ADMIN && (
        <div className="space-y-4">
          {isPlatformLimitReached && (
            <div className="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl text-amber-800 dark:text-amber-200 text-xs">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>
                Maximum active plan limit ({maxPlatformPlans}/{maxPlatformPlans}) reached. Edit existing plans or archive one before creating a new tier.
              </span>
            </div>
          )}

          {isLoadingPlatformPlans ? (
            <div className="flex items-center justify-center py-16 text-xs text-muted-foreground gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
              <span>Loading platform plans...</span>
            </div>
          ) : isPlatformPlansError ? (
            <div className="flex items-center gap-2 p-4 bg-destructive/10 border border-destructive/20 rounded-2xl text-destructive text-xs">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{platformPlansError?.message || 'Failed to load platform plans.'}</span>
            </div>
          ) : platformPlans.length === 0 ? (
            <div className="text-center py-16 border border-dashed rounded-2xl border-border/80">
              <p className="text-sm font-semibold text-muted-foreground">
                No platform plans created yet.
              </p>
              <Button
                variant="link"
                onClick={handleCreatePlan}
                className="text-indigo-600 text-xs mt-1 cursor-pointer"
              >
                Create your first platform tier
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {platformPlans.map((plan) => (
                <PlanCard
                  key={plan.plan_id}
                  plan={plan as PlatformPlanEntity}
                  isPlatformPlan={true}
                  userRole={userRole}
                  currentOrgId={currentOrgId}
                  onEditPlan={handleEditPlan}
                  onDeletePlan={handleDeletePlan}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* 2. Organization View */}
      {userRole === UserRole.ORGANIZATION && (
        <Tabs defaultValue="platform_tiers" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <TabsList className="bg-muted/60 p-1 rounded-xl">
              <TabsTrigger value="platform_tiers" className="text-xs font-bold rounded-lg">
                Institute Plans & Upgrades
              </TabsTrigger>
              <TabsTrigger value="student_plans" className="text-xs font-bold rounded-lg">
                Student Pricing Tiers ({activeOrgPlansCount}/{maxOrgPlans})
              </TabsTrigger>
            </TabsList>

            <Button
              onClick={handleCreatePlan}
              disabled={isOrgLimitReached || createOrgPlanMutation.isPending}
              size="sm"
              className="rounded-xl text-xs font-bold h-9 bg-indigo-600 hover:bg-indigo-700 text-white gap-2 shadow-xs shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus className="h-4 w-4" />
              <span>
                {isOrgLimitReached
                  ? `Plan Limit Reached (${activeOrgPlansCount}/${maxOrgPlans})`
                  : `Create Student Tier (${activeOrgPlansCount}/${maxOrgPlans})`}
              </span>
            </Button>
          </div>

          {/* Org: Platform Plans to upgrade their own capacity */}
          <TabsContent value="platform_tiers" className="space-y-4">
            {isLoadingPlatformPlans ? (
              <div className="flex items-center justify-center py-16 text-xs text-muted-foreground gap-2">
                <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                <span>Loading institute plans...</span>
              </div>
            ) : isPlatformPlansError ? (
              <div className="flex items-center gap-2 p-4 bg-destructive/10 border border-destructive/20 rounded-2xl text-destructive text-xs">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{platformPlansError?.message || 'Failed to load institute plans.'}</span>
              </div>
            ) : platformPlans.filter((plan) => plan.is_active).length === 0 ? (
              <div className="text-center py-16 border border-dashed rounded-2xl border-border/80">
                <p className="text-sm font-semibold text-muted-foreground">
                  No institute plans available right now.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {platformPlans
                  .filter((plan) => plan.is_active)
                  .map((plan) => (
                    <PlanCard
                      key={plan.plan_id}
                      plan={plan as PlatformPlanEntity}
                      isPlatformPlan={true}
                      userRole={userRole}
                      currentOrgId={currentOrgId}
                      onSelectPlan={handleSelectPlan}
                    />
                  ))}
              </div>
            )}
          </TabsContent>

          {/* Org: Student Plans created for enrolled students */}
          <TabsContent value="student_plans" className="space-y-4">
            {isOrgLimitReached && (
              <div className="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl text-amber-800 dark:text-amber-200 text-xs">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>
                  Maximum active student plans reached ({maxOrgPlans}/{maxOrgPlans}). Deactivate or edit a tier to publish a new one.
                </span>
              </div>
            )}

            {isLoadingOrgPlans ? (
              <div className="flex items-center justify-center py-16 text-xs text-muted-foreground gap-2">
                <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                <span>Loading student plans...</span>
              </div>
            ) : isOrgPlansError ? (
              <div className="flex items-center gap-2 p-4 bg-destructive/10 border border-destructive/20 rounded-2xl text-destructive text-xs">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{orgPlansError?.message || 'Failed to load student plans.'}</span>
              </div>
            ) : orgPlans.length === 0 ? (
              <div className="text-center py-16 border border-dashed rounded-2xl border-border/80">
                <p className="text-sm font-semibold text-muted-foreground">No student plans created yet.</p>
                <Button
                  variant="link"
                  onClick={handleCreatePlan}
                  className="text-indigo-600 text-xs mt-1 cursor-pointer"
                >
                  Create your first student tier
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {orgPlans.map((plan) => (
                  <PlanCard
                    key={plan.plan_id}
                    plan={plan as OrganizationPlanEntity}
                    isPlatformPlan={false}
                    userRole={userRole}
                    currentOrgId={currentOrgId}
                    onEditPlan={handleEditPlan}
                    onDeletePlan={handleDeletePlan}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}

      {/* 3. Student View */}
      {userRole === UserRole.STUDENT && (
        <>
          {isLoadingOrgPlans ? (
            <div className="flex items-center justify-center py-16 text-xs text-muted-foreground gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
              <span>Loading available plans...</span>
            </div>
          ) : isOrgPlansError ? (
            <div className="flex items-center gap-2 p-4 bg-destructive/10 border border-destructive/20 rounded-2xl text-destructive text-xs">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{orgPlansError?.message || 'Unable to load plans right now.'}</span>
            </div>
          ) : orgPlans.filter((plan) => plan.is_active).length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-16 px-4 border border-dashed rounded-2xl border-border/80 bg-muted/20">
              <Sparkles className="h-6 w-6 text-muted-foreground/70 mb-2" />
              <p className="text-sm font-semibold text-foreground">
                No subscription plans available yet
              </p>
              <p className="text-xs text-muted-foreground mt-1 max-w-md">
                Your organization hasn&apos;t published any active plans right now. Please check back later or contact your institute administrator.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {orgPlans
                .filter((plan) => plan.is_active)
                .map((plan) => (
                  <PlanCard
                    key={plan.plan_id}
                    plan={plan as OrganizationPlanEntity}
                    isPlatformPlan={false}
                    userRole={userRole}
                    currentOrgId={currentOrgId}
                    onSelectPlan={handleSelectPlan}
                  />
                ))}
            </div>
          )}
        </>
      )}

      {/* Dialogs */}
      <PlanFormDialog
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        planToEdit={editingPlan}
        isPlatformPlan={userRole === UserRole.ADMIN}
        onSubmit={handleSavePlan}
      />

      <CheckoutDialog
        isOpen={isCheckoutOpen}
        onOpenChange={setIsCheckoutOpen}
        plan={selectedPlanForCheckout}
        billingCycle={selectedBillingCycle}
        userRole={userRole}
        onPaymentSuccess={() => {
          toast.success('Subscription activated successfully')
        }}
      />
    </main>
  )
}