import { useState, useMemo } from 'react'
import {
  Trophy,
  Clock,
  HelpCircle,
  Award,
  Calendar,
  MoreHorizontal,
  Edit3,
  Trash2,
  Plus,
  FolderPlus,
  Filter,
  Eye,
  Play,
  Lock,
  Globe,
  Loader2,
  AlertCircle,
} from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ContestStatus, UserRole, type UserRoleType } from '@/config/enums'
import { useContestList, useContestDetail } from '../api/useContestQueries'
import { useContestMutations } from '../api/useContestMutations'
import { useAttemptMutations } from '../../tests/api/useAttemptMutations'
import TestRunnerView from '../../tests/views/TestRunnerView'
import type {
  AllowedPlanSummary,
  ContestDetails,
  ContestListItem,
  CreateContestDto,
  UpdateContestDto,
} from '../types/contest.types'
import ContestDetailsView from './ContestDetailsView'
import ContestFormModal from '../components/ContestFormModal'

export type ContestTimeState = 'UPCOMING' | 'LIVE' | 'ENDED'

export const STATUS_BADGE_MAP: Record<
  ContestStatus,
  { label: string; className: string }
> = {
  [ContestStatus.DRAFT]: {
    label: 'Draft',
    className: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  [ContestStatus.PUBLISHED]: {
    label: 'Published',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  [ContestStatus.CANCELLED]: {
    label: 'Cancelled',
    className: 'bg-rose-50 text-rose-700 border-rose-200',
  },
}

export const TIME_STATE_BADGE_MAP: Record<
  ContestTimeState,
  { label: string; className: string }
> = {
  LIVE: {
    label: 'Live Now',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  UPCOMING: {
    label: 'Upcoming',
    className: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  ENDED: {
    label: 'Ended',
    className: 'bg-slate-100 text-slate-600 border-slate-200',
  },
}

const STATUS_FILTER_MAP: Record<string, ContestStatus | undefined> = {
  All: undefined,
  Draft: ContestStatus.DRAFT,
  Published: ContestStatus.PUBLISHED,
  Cancelled: ContestStatus.CANCELLED,
}

export function getContestTimeState(
  startTime: string,
  endTime: string
): ContestTimeState {
  const now = Date.now()
  if (now < new Date(startTime).getTime()) return 'UPCOMING'
  if (now > new Date(endTime).getTime()) return 'ENDED'
  return 'LIVE'
}

export function formatContestDateTime(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export interface ContestsViewProps {
  userRole?: UserRoleType
  readOnly?: boolean
  adminOrgId?: string
  orgPlans?: AllowedPlanSummary[]
  onStartContest?: (contest: ContestDetails) => void
}

export default function ContestsView({
  userRole = UserRole.ORGANIZATION,
  readOnly = false,
  adminOrgId,
  orgPlans = [],
  onStartContest,
}: ContestsViewProps) {
  const isStudent = userRole === UserRole.STUDENT
  const isAdmin = userRole === UserRole.ADMIN || readOnly
  const isOrgAuthor = userRole === UserRole.ORGANIZATION && !readOnly

  const [selectedStatus, setSelectedStatus] = useState(
    isStudent ? 'Published' : 'All'
  )
  const [selectedContestId, setSelectedContestId] = useState<string | null>(null)
  const [editingContestId, setEditingContestId] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [cancellingContest, setCancellingContest] =
    useState<ContestListItem | null>(null)
  const [sessionData, setSessionData] = useState<{
    attemptId: string
    contest: ContestDetails
    resData: any
  } | null>(null)

  const statusParam = useMemo(
    () =>
      isStudent ? ContestStatus.PUBLISHED : STATUS_FILTER_MAP[selectedStatus],
    [isStudent, selectedStatus]
  )

  const {
    data: contests = [],
    isLoading,
    isError,
    refetch,
  } = useContestList({ offset: 0, limit: 50, status: statusParam }, adminOrgId)

  const { data: contestDetail, isLoading: isDetailLoading } = useContestDetail(
    selectedContestId || editingContestId || '',
    adminOrgId
  )

  const { createContest, updateContest, deleteContest } = useContestMutations()
  const { startContestAttempt } = useAttemptMutations()

  const handleOpenCreate = () => {
    setEditingContestId(null)
    setIsModalOpen(true)
  }

  const handleOpenEdit = (contestId: string) => {
    setEditingContestId(contestId)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingContestId(null)
  }

  const handleSaveContest = (
    payload: Omit<CreateContestDto, 'organization_id'> | UpdateContestDto
  ) => {
    if (editingContestId) {
      updateContest.mutate(
        { contestId: editingContestId, payload },
        { onSuccess: handleCloseModal }
      )
    } else {
      createContest.mutate(payload, { onSuccess: handleCloseModal })
    }
  }

  const handleConfirmCancel = () => {
    if (!cancellingContest) return
    deleteContest.mutate(cancellingContest.contest_id, {
      onSuccess: () => setCancellingContest(null),
    })
  }

  const handleStartContest = (contest: ContestDetails) => {
    startContestAttempt.mutate(
      { contest_id: contest.contest_id },
      {
        onSuccess: (res) => {
          onStartContest?.(contest)
          setSessionData({
            attemptId: res.data.attempt_id,
            contest,
            resData: res.data,
          })
        },
      }
    )
  }

  if (isStudent && sessionData) {
    const { attemptId, contest, resData } = sessionData
    const details = resData.testsetDetails || contest.set

    return (
      <TestRunnerView
        attemptId={attemptId}
        questions={details?.questions || contest.set.questions || []}
        timerMinutes={resData.timer_minutes || details?.timer_minutes}
        endTime={contest.end_time}
        testName="Contest"
        setName={details?.name || contest.set.name}
        positiveMarks={details?.positive_marking_value}
        isNegativeMarking={details?.is_negative_marking}
        negativeMarks={details?.negative_score_value}
        exitLabel="Back to Contests"
        onExit={() => {
          setSessionData(null)
          setSelectedContestId(null)
        }}
      />
    )
  }

  return (
    <>
      {selectedContestId ? (
        isDetailLoading || !contestDetail ? (
          <div className="min-h-[50vh] flex items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
          </div>
        ) : (
          <ContestDetailsView
            contest={contestDetail}
            isStudent={isStudent}
            isOrgAuthor={isOrgAuthor}
            onBack={() => setSelectedContestId(null)}
            onEdit={(c) => handleOpenEdit(c.contest_id)}
            onStartContest={handleStartContest}
          />
        )
      ) : (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                  {isAdmin ? 'Audit Contests' : 'Contests'}
                </h2>
                <Badge
                  variant="secondary"
                  className="text-[11px] font-semibold bg-slate-100 text-slate-600 rounded-lg px-2"
                >
                  {contests.length} {isStudent ? 'Available' : 'Total'}
                </Badge>
                {isAdmin && (
                  <Badge
                    variant="outline"
                    className="text-[10px] font-bold bg-amber-50 text-amber-800 border-amber-200"
                  >
                    Read-Only Audit
                  </Badge>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {isAdmin
                  ? 'Read-only inspection of scheduled contests and plan gating.'
                  : isStudent
                    ? 'Join published scheduled contests eligible for your subscription.'
                    : 'Schedule, configure plan access, and publish time-bound contests.'}
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {!isStudent && (
                <div className="flex items-center gap-1.5">
                  <Filter className="h-3.5 w-3.5 text-slate-400" />
                  <Select
                    value={selectedStatus}
                    onValueChange={(val) => val && setSelectedStatus(val)}
                  >
                    <SelectTrigger className="h-9 w-[135px] rounded-xl text-xs bg-white border-slate-200">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl text-xs z-30">
                      <SelectItem value="All">All</SelectItem>
                      <SelectItem value="Draft">Draft</SelectItem>
                      <SelectItem value="Published">Published</SelectItem>
                      <SelectItem value="Cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {isOrgAuthor && contests.length > 0 && (
                <Button
                  type="button"
                  onClick={handleOpenCreate}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl h-10 px-4 gap-2 shadow-xs cursor-pointer shrink-0"
                >
                  <Plus className="h-4 w-4" /> Create Contest
                </Button>
              )}
            </div>
          </div>

          {isLoading ? (
            <div className="min-h-[45vh] flex items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
            </div>
          ) : isError ? (
            <div className="min-h-[45vh] flex items-center justify-center p-4">
              <div className="text-center space-y-3 max-w-sm w-full bg-white border border-rose-200 rounded-2xl p-6">
                <AlertCircle className="h-8 w-8 text-rose-500 mx-auto" />
                <p className="text-xs font-semibold text-slate-800">
                  Failed to load contests
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => refetch()}
                  className="rounded-xl text-xs cursor-pointer"
                >
                  Try Again
                </Button>
              </div>
            </div>
          ) : contests.length === 0 ? (
            <div className="min-h-[50vh] flex items-center justify-center p-4">
              <div className="text-center space-y-4 max-w-sm w-full bg-white border border-slate-200/80 rounded-3xl p-8 shadow-xs">
                <div className="h-14 w-14 mx-auto rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shadow-inner">
                  <FolderPlus className="h-7 w-7" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-slate-900">
                    No Contests Found
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {isStudent
                      ? 'There are currently no published contests available for your plan.'
                      : 'Create a contest with a schedule, plan access, scoring rules, and questions.'}
                  </p>
                </div>
                {isOrgAuthor && (
                  <Button
                    type="button"
                    onClick={handleOpenCreate}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl h-10 px-5 gap-2 shadow-xs cursor-pointer"
                  >
                    <Plus className="h-4 w-4" /> Create Contest
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {contests.map((contest) => {
                const statusMeta = STATUS_BADGE_MAP[contest.status]
                const timeState = getContestTimeState(
                  contest.start_time,
                  contest.end_time
                )
                const timeMeta = TIME_STATE_BADGE_MAP[timeState]
                const isCancelled = contest.status === ContestStatus.CANCELLED
                const isLockedForStudent = isStudent && timeState === 'UPCOMING'

                return (
                  <Card
                    key={contest.contest_id}
                    onClick={() => {
                      if (!isLockedForStudent) {
                        setSelectedContestId(contest.contest_id)
                      }
                    }}
                    className={`group relative rounded-2xl border border-slate-200/80 bg-white transition-all duration-200 flex flex-col justify-between overflow-hidden ${
                      isLockedForStudent
                        ? 'opacity-85 cursor-not-allowed'
                        : 'hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-50/50 cursor-pointer'
                    }`}
                  >
                    <div className="h-1.5 w-full bg-linear-to-r from-indigo-500 via-sky-400 to-teal-400 opacity-80" />

                    <CardContent className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <div className="h-9 w-9 rounded-xl bg-linear-to-br from-indigo-50 to-indigo-100/60 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0 group-hover:scale-105 transition-transform duration-200">
                            <Trophy className="h-4 w-4" />
                          </div>
                          <Badge
                            variant="outline"
                            className={`text-[10px] font-semibold py-0.5 ${timeMeta.className}`}
                          >
                            {timeMeta.label}
                          </Badge>
                          {!isStudent && (
                            <Badge
                              variant="outline"
                              className={`text-[10px] font-semibold py-0.5 ${statusMeta.className}`}
                            >
                              {statusMeta.label}
                            </Badge>
                          )}
                        </div>

                        {isOrgAuthor && !isCancelled && (
                          <div onClick={(e) => e.stopPropagation()}>
                            <DropdownMenu>
                              <DropdownMenuTrigger className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer outline-none border-0 bg-transparent">
                                <MoreHorizontal className="h-4 w-4" />
                              </DropdownMenuTrigger>
                              <DropdownMenuContent
                                align="end"
                                className="w-44 rounded-xl p-1 shadow-lg border-slate-200 bg-white z-30"
                              >
                                <DropdownMenuItem
                                  onClick={() =>
                                    handleOpenEdit(contest.contest_id)
                                  }
                                  className="text-xs font-medium gap-2 rounded-lg cursor-pointer py-2 text-slate-700 hover:bg-slate-50"
                                >
                                  <Edit3 className="h-3.5 w-3.5 text-slate-400" />
                                  <span>Edit</span>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator className="my-1 bg-slate-100" />
                                <DropdownMenuItem
                                  onClick={() => setCancellingContest(contest)}
                                  className="text-xs font-medium gap-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer py-2"
                                >
                                  <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                                  <span>Cancel Contest</span>
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        )}
                      </div>

                      <div className="space-y-2 flex-1">
                        <h3 className="text-sm font-bold text-slate-900 tracking-tight leading-snug group-hover:text-indigo-600 transition-colors line-clamp-1">
                          {contest.set.name}
                        </h3>
                        {contest.set.description && (
                          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed font-normal">
                            {contest.set.description}
                          </p>
                        )}

                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 pt-1">
                          <Calendar className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                          <span className="truncate">
                            {formatContestDateTime(contest.start_time)} –{' '}
                            {formatContestDateTime(contest.end_time)}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {contest.allowed_plans.length === 0 ? (
                            <Badge
                              variant="outline"
                              className="text-[10px] font-medium bg-emerald-50/70 text-emerald-700 border-emerald-200 gap-1 py-0.5"
                            >
                              <Globe className="h-3 w-3" /> Open to All
                            </Badge>
                          ) : (
                            contest.allowed_plans.map((plan) => (
                              <Badge
                                key={plan.plan_id}
                                variant="outline"
                                className={`text-[10px] font-medium gap-1 py-0.5 ${
                                  plan.is_active
                                    ? 'bg-indigo-50/70 text-indigo-700 border-indigo-200'
                                    : 'bg-slate-100 text-slate-500 border-slate-300 line-through'
                                }`}
                              >
                                <Lock className="h-3 w-3" />
                                {plan.name}
                              </Badge>
                            ))
                          )}
                        </div>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          <Badge
                            variant="outline"
                            className="text-[11px] font-medium text-slate-700 bg-slate-50 border-slate-200 gap-1 py-0.5"
                          >
                            <Clock className="h-3 w-3 text-slate-400" />
                            {contest.set.timer_minutes}m
                          </Badge>
                          <Badge
                            variant="outline"
                            className="text-[11px] font-medium text-slate-700 bg-slate-50 border-slate-200 gap-1 py-0.5"
                          >
                            <HelpCircle className="h-3 w-3 text-slate-400" />
                            {contest.set.total_questions} Qs
                          </Badge>
                          <Badge
                            variant="outline"
                            className="text-[11px] font-medium text-emerald-700 bg-emerald-50 border-emerald-200 gap-1 py-0.5"
                          >
                            <Award className="h-3 w-3 text-emerald-500" />+
                            {contest.set.positive_marking_value} Marks
                          </Badge>
                          {contest.set.is_negative_marking && (
                            <Badge
                              variant="outline"
                              className="text-[11px] font-medium text-rose-700 bg-rose-50 border-rose-200 gap-1 py-0.5"
                            >
                              -{contest.set.negative_score_value} Neg
                            </Badge>
                          )}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-100">
                        <Button
                          type="button"
                          variant={
                            isStudent && !isLockedForStudent
                              ? 'default'
                              : 'outline'
                          }
                          disabled={isLockedForStudent}
                          className={
                            isStudent
                              ? isLockedForStudent
                                ? 'w-full h-9 rounded-xl text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200 gap-2 cursor-not-allowed disabled:opacity-100'
                                : 'w-full h-9 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white gap-2 shadow-xs cursor-pointer transition-all'
                              : 'w-full h-9 rounded-xl text-xs font-semibold text-slate-700 bg-slate-50/70 border-slate-200 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 flex items-center justify-center gap-1.5 transition-all cursor-pointer'
                          }
                        >
                          {isStudent ? (
                            isLockedForStudent ? (
                              <>
                                <Lock className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                                <span>
                                  Starts{' '}
                                  {formatContestDateTime(contest.start_time)}
                                </span>
                              </>
                            ) : (
                              <>
                                <Play className="h-3.5 w-3.5 fill-current" />
                                <span>Open Contest</span>
                              </>
                            )
                          ) : (
                            <>
                              <Eye className="h-3.5 w-3.5" />
                              <span>
                                {isAdmin ? 'Inspect Contest' : 'View Details'}
                              </span>
                            </>
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      )}

      {isOrgAuthor && (
        <ContestFormModal
          isOpen={isModalOpen}
          contest={editingContestId ? (contestDetail ?? null) : null}
          orgPlans={orgPlans}
          isSubmitting={createContest.isPending || updateContest.isPending}
          onClose={handleCloseModal}
          onSubmit={handleSaveContest}
        />
      )}

      <Dialog
        open={Boolean(cancellingContest)}
        onOpenChange={(open) => !open && setCancellingContest(null)}
      >
        <DialogContent className="sm:max-w-[400px] rounded-2xl bg-white p-5">
          <DialogHeader>
            <DialogTitle className="text-sm font-bold text-slate-900">
              Cancel Contest?
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Are you sure you want to cancel{' '}
              <strong className="text-slate-800">
                {cancellingContest?.set.name}
              </strong>
              ? Students will no longer be able to access it.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={deleteContest.isPending}
              onClick={() => setCancellingContest(null)}
              className="rounded-xl text-xs cursor-pointer"
            >
              Keep Contest
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={deleteContest.isPending}
              onClick={handleConfirmCancel}
              className="rounded-xl text-xs bg-rose-600 hover:bg-rose-700 text-white font-semibold cursor-pointer gap-1.5"
            >
              {deleteContest.isPending && (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              )}
              Yes, Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}