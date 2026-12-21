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
  ArrowLeft,
  FileQuestion,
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
import { UserRole, type UserRoleType, CorrectAnswer } from '@/config/enums'

// ---------------------------------------------------------------------------
// LOCAL MOCK TYPES & DATA (UI-ONLY PHASE)
// ---------------------------------------------------------------------------
export type MockContestStatus = 'DRAFT' | 'PUBLISHED' | 'CANCELLED'

export interface MockQuestion {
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
  set: {
    set_id: string
    name: string
    description: string
    total_questions: number
    timer_minutes: number
    positive_marking_value: number
    is_negative_marking: boolean
    negative_score_value?: string
    questions: MockQuestion[]
  }
}

const INITIAL_MOCK_CONTESTS: MockContestItem[] = [
  {
    contest_id: 'c-1',
    start_time: '2026-12-24T10:00:00.000Z',
    end_time: '2026-12-24T12:00:00.000Z',
    status: 'PUBLISHED',
    set: {
      set_id: 's-1',
      name: 'Weekly Algorithms Blitz #14',
      description: 'Graphs, DP, and greedy problems timed for competitive programming practice.',
      total_questions: 10,
      timer_minutes: 45,
      positive_marking_value: 4,
      is_negative_marking: true,
      negative_score_value: '1',
      questions: [
        {
          question_id: 'q-1',
          question_text: 'What is the time complexity of Dijkstra’s algorithm using a binary min-heap?',
          option_a: 'O(V^2)',
          option_b: 'O((V + E) log V)',
          option_c: 'O(E log E)',
          option_d: 'O(V + E)',
          correct_answer: CorrectAnswer.B,
        },
        {
          question_id: 'q-2',
          question_text: 'Which data structure is typically used to implement BFS traversal?',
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
    start_time: '2026-12-28T14:00:00.000Z',
    end_time: '2026-12-28T15:30:00.000Z',
    status: 'DRAFT',
    set: {
      set_id: 's-2',
      name: 'SQL & Indexing Sprint',
      description: 'B-Tree indexes, query planners, window functions, and PostgreSQL transactions.',
      total_questions: 15,
      timer_minutes: 30,
      positive_marking_value: 2,
      is_negative_marking: false,
      questions: [],
    },
  },
  {
    contest_id: 'c-3',
    start_time: '2026-12-10T09:00:00.000Z',
    end_time: '2026-12-10T10:00:00.000Z',
    status: 'CANCELLED',
    set: {
      set_id: 's-3',
      name: 'System Design Rapid Fire',
      description: 'Caching strategies, sharding, rate limiters, and load balancing fundamentals.',
      total_questions: 12,
      timer_minutes: 25,
      positive_marking_value: 3,
      is_negative_marking: true,
      negative_score_value: '0.5',
      questions: [],
    },
  },
]

const STATUS_BADGE_MAP: Record<MockContestStatus, { label: string; className: string }> = {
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

const ENUM_TO_LETTER: Record<number, string> = {
  [CorrectAnswer.A]: 'A',
  [CorrectAnswer.B]: 'B',
  [CorrectAnswer.C]: 'C',
  [CorrectAnswer.D]: 'D',
}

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

  const [contests, setContests] = useState<MockContestItem[]>(INITIAL_MOCK_CONTESTS)
  const [selectedStatus, setSelectedStatus] = useState<string>(isStudent ? 'PUBLISHED' : 'ALL')
  const [selectedContest, setSelectedContest] = useState<MockContestItem | null>(null)

  const filteredContests = useMemo(() => {
    if (isStudent) return contests.filter((c) => c.status === 'PUBLISHED')
    if (selectedStatus === 'ALL') return contests
    return contests.filter((c) => c.status === selectedStatus)
  }, [contests, isStudent, selectedStatus])

  const formatDateTime = (iso: string) =>
    new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })

  const handleMockDelete = (contestId: string) => {
    setContests((prev) =>
      prev.map((c) => (c.contest_id === contestId ? { ...c, status: 'CANCELLED' } : c))
    )
  }

  // -------------------------------------------------------------------------
  // DETAILS VIEW (INLINE MOCK SWITCH)
  // -------------------------------------------------------------------------
  if (selectedContest) {
    const questions = selectedContest.set.questions || []
    const showAnswers = !isStudent

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200/80">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setSelectedContest(null)}
              className="h-8 w-8 p-0 rounded-xl text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-indigo-600">Contests</span>
                <span className="text-xs text-slate-400">/</span>
                <span className="text-xs text-slate-500 font-medium">Contest Overview</span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                {selectedContest.set.name}
              </h2>
            </div>
          </div>

          {isOrgAuthor && selectedContest.status !== 'CANCELLED' && (
            <Button
              type="button"
              size="sm"
              className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold h-9 px-3 gap-1.5 shadow-xs cursor-pointer"
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>Edit Contest & Questions</span>
            </Button>
          )}
        </div>

        {/* Schedule Banner */}
        <div className="p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-100 flex flex-wrap items-center justify-between gap-3 text-xs text-indigo-900">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-indigo-600 shrink-0" />
            <span className="font-semibold">Schedule:</span>
            <span>
              {formatDateTime(selectedContest.start_time)} — {formatDateTime(selectedContest.end_time)}
            </span>
          </div>
          <Badge
            variant="outline"
            className={`text-[11px] font-semibold ${STATUS_BADGE_MAP[selectedContest.status].className}`}
          >
            {STATUS_BADGE_MAP[selectedContest.status].label}
          </Badge>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-1">
            <div className="flex items-center gap-1.5 text-slate-500 text-xs font-medium">
              <Clock className="h-3.5 w-3.5 text-indigo-500" />
              <span>Duration</span>
            </div>
            <p className="text-base font-bold text-slate-900">
              {selectedContest.set.timer_minutes} Mins
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-1">
            <div className="flex items-center gap-1.5 text-slate-500 text-xs font-medium">
              <HelpCircle className="h-3.5 w-3.5 text-sky-500" />
              <span>Total Questions</span>
            </div>
            <p className="text-base font-bold text-slate-900">
              {selectedContest.set.total_questions} Questions
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-1">
            <div className="flex items-center gap-1.5 text-slate-500 text-xs font-medium">
              <Award className="h-3.5 w-3.5 text-emerald-500" />
              <span>Marking Scheme</span>
            </div>
            <p className="text-base font-bold text-emerald-600">
              +{selectedContest.set.positive_marking_value} Marks
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-1">
            <div className="flex items-center gap-1.5 text-slate-500 text-xs font-medium">
              <Award className="h-3.5 w-3.5 text-rose-500" />
              <span>Negative Penalty</span>
            </div>
            <p className="text-base font-bold text-rose-600">
              {selectedContest.set.is_negative_marking
                ? `-${selectedContest.set.negative_score_value} Marks`
                : 'Disabled'}
            </p>
          </div>
        </div>

        {/* Instructions */}
        {selectedContest.set.description && (
          <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 text-xs text-slate-600 leading-relaxed">
            <strong className="text-slate-800 font-semibold block mb-0.5">
              Instructions & Syllabus:
            </strong>
            {selectedContest.set.description}
          </div>
        )}

        {/* Question Catalog */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900">Question Catalog</h3>
            <Badge
              variant="outline"
              className="text-[11px] font-semibold bg-indigo-50 text-indigo-700 border-indigo-100"
            >
              {questions.length} / {selectedContest.set.total_questions} Ready
            </Badge>
          </div>

          {questions.length === 0 ? (
            <div className="text-center py-12 rounded-2xl border border-dashed border-slate-200 bg-white space-y-3">
              <div className="h-12 w-12 mx-auto rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                <FileQuestion className="h-6 w-6" />
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-slate-800">No Questions Configured</p>
                <p className="text-[11px] text-slate-500">
                  Add questions to prepare this contest for publishing.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {questions.map((q, idx) => {
                const letter =
                  q.correct_answer !== undefined
                    ? ENUM_TO_LETTER[q.correct_answer] || 'N/A'
                    : 'N/A'

                return (
                  <Card
                    key={q.question_id}
                    className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs"
                  >
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 rounded-lg px-2 py-0.5">
                          Q{idx + 1}
                        </span>
                        {showAnswers && q.correct_answer !== undefined && (
                          <Badge
                            variant="outline"
                            className="text-[10px] font-medium text-emerald-700 bg-emerald-50 border-emerald-200"
                          >
                            Correct: Option {letter}
                          </Badge>
                        )}
                      </div>

                      <p className="text-xs font-semibold text-slate-900 leading-relaxed">
                        {q.question_text}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        {[
                          { key: 'A', text: q.option_a, enumVal: CorrectAnswer.A },
                          { key: 'B', text: q.option_b, enumVal: CorrectAnswer.B },
                          { key: 'C', text: q.option_c, enumVal: CorrectAnswer.C },
                          { key: 'D', text: q.option_d, enumVal: CorrectAnswer.D },
                        ].map((opt) => {
                          const isCorrect = showAnswers && q.correct_answer === opt.enumVal
                          return (
                            <div
                              key={opt.key}
                              className={`flex items-center gap-2 p-2 rounded-xl text-xs border ${
                                isCorrect
                                  ? 'bg-emerald-50/70 border-emerald-300 text-emerald-900 font-semibold'
                                  : 'bg-slate-50/60 border-slate-200 text-slate-700'
                              }`}
                            >
                              <span
                                className={`h-5 w-5 rounded-md flex items-center justify-center text-[10px] font-bold shrink-0 ${
                                  isCorrect
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-slate-200 text-slate-600'
                                }`}
                              >
                                {opt.key}
                              </span>
                              <span className="truncate">{opt.text}</span>
                            </div>
                          )
                        })}
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      </div>
    )
  }

  // -------------------------------------------------------------------------
  // LIST VIEW
  // -------------------------------------------------------------------------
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
              ? 'Read-only inspection of scheduled contests and question sets.'
              : isStudent
                ? 'Join published scheduled contests and compete against the clock.'
                : 'Schedule, configure, and publish time-bound competitive contests.'}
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
              <h3 className="text-base font-bold text-slate-900">No Contests Found</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                {isStudent
                  ? 'There are currently no published contests available.'
                  : 'Create a contest with a schedule, scoring rules, and questions.'}
              </p>
            </div>
            {isOrgAuthor && (
              <Button
                type="button"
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
                        className={`text-[10px] font-semibold py-0.5 ${statusMeta.className}`}
                      >
                        {statusMeta.label}
                      </Badge>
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
                            <DropdownMenuItem className="text-xs font-medium gap-2 rounded-lg cursor-pointer py-2 text-slate-700 hover:bg-slate-50">
                              <Edit3 className="h-3.5 w-3.5 text-slate-400" />
                              <span>Edit</span>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="my-1 bg-slate-100" />
                            <DropdownMenuItem
                              onClick={() => handleMockDelete(contest.contest_id)}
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
                        {formatDateTime(contest.start_time)} – {formatDateTime(contest.end_time)}
                      </span>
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
                        <Award className="h-3 w-3 text-emerald-500" />
                        +{contest.set.positive_marking_value} Marks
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
                          <span>{isAdmin ? 'Inspect Contest' : 'View Details'}</span>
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
  )
}