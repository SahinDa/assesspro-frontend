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
import { UserRole, type UserRoleType, CorrectAnswer } from '@/config/enums'
import ContestDetailsView from './ContestDetailsView'
import ContestFormModal from '../components/ContestFormModal'

// ---------------------------------------------------------------------------
// INLINE MOCK TYPES, DATA & HELPERS (Remove/move during API integration)
// ---------------------------------------------------------------------------
export type MockContestStatus = 'DRAFT' | 'PUBLISHED' | 'CANCELLED'
export type ContestTimeState = 'UPCOMING' | 'LIVE' | 'ENDED'

export interface MockAllowedPlan {
  plan_id: string
  name: string
  is_active: boolean
}

export interface MockContestQuestion {
  question_id: string
  question_text: string
  option_a: string
  option_b: string
  option_c: string
  option_d: string
  correct_answer?: number
}

export interface MockContestItem {
  contest_id: string
  start_time: string
  end_time: string
  status: MockContestStatus
  allowed_plan_ids: string[]
  allowed_plans: MockAllowedPlan[]
  set: {
    set_id: string
    name: string
    description: string
    total_questions: number
    timer_minutes: number
    positive_marking_value: number
    is_negative_marking: boolean
    negative_score_value?: string
    questions: MockContestQuestion[]
  }
}

export const MOCK_ORG_PLANS: MockAllowedPlan[] = [
  { plan_id: 'plan-pro', name: 'Pro Tier', is_active: true },
  { plan_id: 'plan-elite', name: 'Elite Cohort', is_active: true },
  { plan_id: 'plan-legacy', name: 'Legacy 2025', is_active: false },
]

export const INITIAL_MOCK_CONTESTS: MockContestItem[] = [
  {
    contest_id: 'c-1',
    start_time: '2026-12-22T18:00:00.000Z',
    end_time: '2026-12-23T18:00:00.000Z',
    status: 'PUBLISHED',
    allowed_plan_ids: ['plan-pro'],
    allowed_plans: [{ plan_id: 'plan-pro', name: 'Pro Tier', is_active: true }],
    set: {
      set_id: 's-1',
      name: 'Weekly Algorithms Blitz #14',
      description:
        'Graphs, dynamic programming, and greedy problems timed for competitive programming practice.',
      total_questions: 2,
      timer_minutes: 45,
      positive_marking_value: 4,
      is_negative_marking: true,
      negative_score_value: '1',
      questions: [
        {
          question_id: 'q-1',
          question_text:
            'What is the time complexity of Dijkstra’s algorithm using a binary min-heap?',
          option_a: 'O(V^2)',
          option_b: 'O((V + E) log V)',
          option_c: 'O(E log E)',
          option_d: 'O(V + E)',
          correct_answer: CorrectAnswer.B,
        },
        {
          question_id: 'q-2',
          question_text:
            'Which data structure is typically used to implement BFS traversal?',
          option_a: 'Stack',
          option_b: 'Priority Queue',
          option_c: 'Queue',
          option_d: 'Trie',
          correct_answer: CorrectAnswer.C,
        },
      ],
    },
  },
  {
    contest_id: 'c-2',
    start_time: '2026-12-28T10:00:00.000Z',
    end_time: '2026-12-28T12:00:00.000Z',
    status: 'PUBLISHED',
    allowed_plan_ids: [],
    allowed_plans: [],
    set: {
      set_id: 's-2',
      name: 'Open SQL & Indexing Sprint',
      description:
        'Open to all enrolled students. Covers B-Tree indexes, query planners, and transactions.',
      total_questions: 15,
      timer_minutes: 30,
      positive_marking_value: 2,
      is_negative_marking: false,
      questions: [],
    },
  },
  {
    contest_id: 'c-3',
    start_time: '2026-12-30T14:00:00.000Z',
    end_time: '2026-12-30T15:30:00.000Z',
    status: 'DRAFT',
    allowed_plan_ids: ['plan-elite', 'plan-legacy'],
    allowed_plans: [
      { plan_id: 'plan-elite', name: 'Elite Cohort', is_active: true },
      { plan_id: 'plan-legacy', name: 'Legacy 2025', is_active: false },
    ],
    set: {
      set_id: 's-3',
      name: 'System Design Rapid Fire',
      description:
        'Caching strategies, sharding, rate limiters, and load balancing fundamentals.',
      total_questions: 12,
      timer_minutes: 25,
      positive_marking_value: 3,
      is_negative_marking: true,
      negative_score_value: '0.5',
      questions: [],
    },
  },
  {
    contest_id: 'c-4',
    start_time: '2026-12-10T09:00:00.000Z',
    end_time: '2026-12-10T10:00:00.000Z',
    status: 'CANCELLED',
    allowed_plan_ids: [],
    allowed_plans: [],
    set: {
      set_id: 's-4',
      name: 'Frontend Architecture Mock',
      description:
        'React rendering patterns, state management, and performance profiling.',
      total_questions: 10,
      timer_minutes: 20,
      positive_marking_value: 2,
      is_negative_marking: false,
      questions: [],
    },
  },
]

export const STATUS_BADGE_MAP: Record<
  MockContestStatus,
  { label: string; className: string }
> = {
  DRAFT: {
    label: 'Draft',
    className: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  PUBLISHED: {
    label: 'Published',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  CANCELLED: {
    label: 'Cancelled',
    className: 'bg-rose-50 text-rose-700 border-rose-200',
  },
}

export function getContestTimeState(
  startTime: string,
  endTime: string
): ContestTimeState {
  const now = Date.now()
  const start = new Date(startTime).getTime()
  const end = new Date(endTime).getTime()
  if (now < start) return 'UPCOMING'
  if (now > end) return 'ENDED'
  return 'LIVE'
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

export function formatContestDateTime(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// ---------------------------------------------------------------------------
// COMPONENT
// ---------------------------------------------------------------------------
export interface ContestsViewProps {
  userRole?: UserRoleType
  readOnly?: boolean
}

export default function ContestsView({
  userRole = UserRole.ORGANIZATION,
  readOnly = false,
}: ContestsViewProps) {
  const isStudent = userRole === UserRole.STUDENT
  const isAdmin = userRole === UserRole.ADMIN || readOnly
  const isOrgAuthor = userRole === UserRole.ORGANIZATION && !readOnly

  const [contests, setContests] = useState<MockContestItem[]>(
    INITIAL_MOCK_CONTESTS
  )
  const [selectedStatus, setSelectedStatus] = useState<string>(
    isStudent ? 'PUBLISHED' : 'ALL'
  )
  const [selectedContest, setSelectedContest] =
    useState<MockContestItem | null>(null)
  const [modalState, setModalState] = useState<{
    isOpen: boolean
    contest: MockContestItem | null
  }>({ isOpen: false, contest: null })
  const [cancellingContest, setCancellingContest] =
    useState<MockContestItem | null>(null)

  const filteredContests = useMemo(() => {
    if (isStudent) return contests.filter((c) => c.status === 'PUBLISHED')
    if (selectedStatus === 'ALL') return contests
    return contests.filter((c) => c.status === selectedStatus)
  }, [contests, isStudent, selectedStatus])

  const handleSaveContest = (saved: MockContestItem) => {
    setContests((prev) => {
      const exists = prev.some((c) => c.contest_id === saved.contest_id)
      if (exists) {
        return prev.map((c) =>
          c.contest_id === saved.contest_id ? saved : c
        )
      }
      return [saved, ...prev]
    })
    if (selectedContest?.contest_id === saved.contest_id) {
      setSelectedContest(saved)
    }
    setModalState({ isOpen: false, contest: null })
  }

  const handleConfirmCancel = () => {
    if (!cancellingContest) return
    setContests((prev) =>
      prev.map((c) =>
        c.contest_id === cancellingContest.contest_id
          ? { ...c, status: 'CANCELLED' }
          : c
      )
    )
    setCancellingContest(null)
  }

  if (selectedContest) {
    return (
      <>
        <ContestDetailsView
          contest={selectedContest}
          isStudent={isStudent}
          isOrgAuthor={isOrgAuthor}
          onBack={() => setSelectedContest(null)}
          onEdit={(c) => setModalState({ isOpen: true, contest: c })}
          onStartContest={(c) => {
            alert(`Demo: Launching TestRunnerView for "${c.set.name}"`)
          }}
        />
        <ContestFormModal
          isOpen={modalState.isOpen}
          contest={modalState.contest}
          orgPlans={MOCK_ORG_PLANS}
          onClose={() => setModalState({ isOpen: false, contest: null })}
          onSubmit={handleSaveContest}
        />
      </>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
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
              {filteredContests.length} {isStudent ? 'Available' : 'Total'}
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
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className="h-9 w-[135px] rounded-xl text-xs bg-white border-slate-200">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent className="rounded-xl text-xs z-30">
                  <SelectItem value="ALL">All</SelectItem>
                  <SelectItem value="DRAFT">Draft</SelectItem>
                  <SelectItem value="PUBLISHED">Published</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {isOrgAuthor && filteredContests.length > 0 && (
            <Button
              type="button"
              onClick={() => setModalState({ isOpen: true, contest: null })}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl h-10 px-4 gap-2 shadow-xs cursor-pointer shrink-0"
            >
              <Plus className="h-4 w-4" /> Create Contest
            </Button>
          )}
        </div>
      </div>

      {/* Empty State vs Grid */}
      {filteredContests.length === 0 ? (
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
                onClick={() => setModalState({ isOpen: true, contest: null })}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl h-10 px-5 gap-2 shadow-xs cursor-pointer"
              >
                <Plus className="h-4 w-4" /> Create Contest
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredContests.map((contest) => {
            const statusMeta = STATUS_BADGE_MAP[contest.status]
            const timeState = getContestTimeState(
              contest.start_time,
              contest.end_time
            )
            const timeMeta = TIME_STATE_BADGE_MAP[timeState]
            const isCancelled = contest.status === 'CANCELLED'

            return (
              <Card
                key={contest.contest_id}
                onClick={() => setSelectedContest(contest)}
                className="group relative rounded-2xl border border-slate-200/80 bg-white hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-50/50 transition-all duration-200 flex flex-col justify-between overflow-hidden cursor-pointer"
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
                                setModalState({ isOpen: true, contest })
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
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed font-normal">
                      {contest.set.description}
                    </p>

                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500 pt-1">
                      <Calendar className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                      <span className="truncate">
                        {formatContestDateTime(contest.start_time)} –{' '}
                        {formatContestDateTime(contest.end_time)}
                      </span>
                    </div>

                    {/* Allowed Plans Badges */}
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

                    {/* Scoring Badges */}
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
                      variant={isStudent ? 'default' : 'outline'}
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedContest(contest)
                      }}
                      className={
                        isStudent
                          ? 'w-full h-9 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white gap-2 shadow-xs cursor-pointer transition-all'
                          : 'w-full h-9 rounded-xl text-xs font-semibold text-slate-700 bg-slate-50/70 border-slate-200 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 flex items-center justify-center gap-1.5 transition-all cursor-pointer'
                      }
                    >
                      {isStudent ? (
                        <>
                          <Play className="h-3.5 w-3.5 fill-current" />
                          <span>Open Contest</span>
                        </>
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

      {/* Create / Edit Modal */}
      {isOrgAuthor && (
        <ContestFormModal
          isOpen={modalState.isOpen}
          contest={modalState.contest}
          orgPlans={MOCK_ORG_PLANS}
          onClose={() => setModalState({ isOpen: false, contest: null })}
          onSubmit={handleSaveContest}
        />
      )}

      {/* Cancel Contest Confirmation Dialog */}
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
              onClick={() => setCancellingContest(null)}
              className="rounded-xl text-xs cursor-pointer"
            >
              Keep Contest
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleConfirmCancel}
              className="rounded-xl text-xs bg-rose-600 hover:bg-rose-700 text-white font-semibold cursor-pointer"
            >
              Yes, Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}