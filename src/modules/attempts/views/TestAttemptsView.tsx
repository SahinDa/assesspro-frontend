import { useState, useMemo } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { Card } from '@/components/ui/card'
import { AttemptType, UserRole, type UserRoleType } from '@/config/enums'
import AttemptFilterBar, { type SortOrder } from '../components/AttemptFilterBar'
import AttemptSummaryCard from '../components/AttemptSummaryCard'
import AttemptReviewSheet from '../components/AttemptReviewSheet'
import { useHistory } from '../api/useHistoryQueries'
import type { AttemptSummaryItem } from '../utils/attemptValidation'

interface TestOption {
  id: string
  title: string
  sets: Array<{ id: string; name: string }>
}

interface TestAttemptsViewProps {
  userRole?: UserRoleType
  orgId?: string
}

export default function TestAttemptsView({
  userRole = UserRole.STUDENT,
  orgId,
}: TestAttemptsViewProps) {
  const { attemptId: routeAttemptId } = useParams<{ attemptId: string }>()
  const navigate = useNavigate()
  const location = useLocation()

  const isOrg =
    userRole === UserRole.ORGANIZATION ||
    (userRole === UserRole.ADMIN && Boolean(orgId))

  const [attemptType, setAttemptType] = useState<AttemptType>(AttemptType.MOCK)
  const [selectedTestId, setSelectedTestId] = useState<string>('ALL')
  const [selectedSetId, setSelectedSetId] = useState<string>('ALL')
  const [sortOrder, setSortOrder] = useState<SortOrder>('date_desc')

  const isContest = attemptType === AttemptType.CONTEST
  const attemptsBasePath = isOrg ? '/dashboard/attempts' : '/student/attempts'

  const { data: historyResponse, isLoading, isError } = useHistory(
    { type: attemptType },
    orgId,
  )

  const attempts: AttemptSummaryItem[] = useMemo(() => {
    const list = historyResponse?.data ?? []
    return list.map((item) => ({
      attempt_id: item.attemptId,
      test_id: (isContest ? item.contestId : item.testId) ?? '',
      test_title: item.testName || item.setName || (isContest ? 'Untitled Contest' : 'Untitled Test'),
      set_id: item.setId,
      set_name: item.setName || 'Default Set',
      student_id: item.userId,
      student_name: item.studentName || 'Student',
      student_email: '',
      attempt_number: item.attemptNumber,
      start_time: item.startTime,
      end_time: item.startTime,
      time_spent_seconds: 0,
      score: item.finalScore ?? 0,
      max_score: 0,
      violation_score: 0,
    }))
  }, [historyResponse, isContest])

  const activeAttempt: AttemptSummaryItem | null = useMemo(() => {
    if (!routeAttemptId) return null

    const matched = attempts.find((a) => a.attempt_id === routeAttemptId)
    if (matched) return matched

    const stateSummary = (location.state as { attemptSummary?: AttemptSummaryItem } | null)
      ?.attemptSummary
    if (stateSummary && stateSummary.attempt_id === routeAttemptId) {
      return stateSummary
    }

    return {
      attempt_id: routeAttemptId,
      test_id: '',
      test_title: 'Assessment Paper',
      set_id: '',
      set_name: 'Submitted Attempt',
      student_id: '',
      student_name: 'Student',
      student_email: '',
      attempt_number: 1,
      start_time: new Date().toISOString(),
      end_time: new Date().toISOString(),
      time_spent_seconds: 0,
      score: 0,
      max_score: 0,
      violation_score: 0,
    }
  }, [routeAttemptId, attempts, location.state])

  const testOptions: TestOption[] = useMemo(() => {
    const record: Record<string, { id: string; title: string; sets: Record<string, string> }> = {}

    attempts.forEach((item) => {
      if (!item.test_id) return
      if (!record[item.test_id]) {
        record[item.test_id] = {
          id: item.test_id,
          title: item.test_title,
          sets: {},
        }
      }
      if (item.set_id && item.set_name) {
        record[item.test_id].sets[item.set_id] = item.set_name
      }
    })

    return Object.values(record).map((t) => ({
      id: t.id,
      title: t.title,
      sets: Object.entries(t.sets).map(([id, name]) => ({ id, name })),
    }))
  }, [attempts])

  const activeTest = useMemo(() => {
    return testOptions.find((t) => t.id === selectedTestId)
  }, [testOptions, selectedTestId])

  const availableSets = useMemo(() => {
    return activeTest ? activeTest.sets : []
  }, [activeTest])

  const handleTypeChange = (nextType: AttemptType) => {
    if (nextType === attemptType) return
    setAttemptType(nextType)
    setSelectedTestId('ALL')
    setSelectedSetId('ALL')
  }

  const handleTestChange = (val: string) => {
    setSelectedTestId(val)
    setSelectedSetId('ALL')
  }

  const filteredAttempts = useMemo(() => {
    return attempts.filter((item) => {
      if (selectedTestId !== 'ALL' && item.test_id !== selectedTestId) return false
      if (!isContest && selectedSetId !== 'ALL' && item.set_id !== selectedSetId) return false
      return true
    }).sort((a, b) => {
      if (sortOrder === 'date_desc') {
        return new Date(b.end_time).getTime() - new Date(a.end_time).getTime()
      }
      if (sortOrder === 'date_asc') {
        return new Date(a.end_time).getTime() - new Date(b.end_time).getTime()
      }
      if (sortOrder === 'score_desc') {
        return b.score - a.score
      }
      if (sortOrder === 'score_asc') {
        return a.score - b.score
      }
      return 0
    })
  }, [attempts, selectedTestId, selectedSetId, sortOrder, isContest])

  // Sub-view: Detailed Attempt Solution Sheet
  if (activeAttempt) {
    return (
      <AttemptReviewSheet
        attempt={activeAttempt}
        isOrg={isOrg}
        onBack={() => navigate(attemptsBasePath)}
      />
    )
  }

  // Primary view: Chronological Feed
  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">
            {isOrg
              ? isContest
                ? 'Contest Submissions Roster'
                : 'Assessment Submissions Roster'
              : isContest
                ? 'My Contest History'
                : 'My Attempt History'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {isOrg
              ? isContest
                ? 'Audit candidate contest attempts, proctoring records, and evaluation breakdowns.'
                : 'Audit candidate exam attempts, proctoring records, and evaluation breakdowns.'
              : isContest
                ? 'Review your past contest entries, score summaries, and solution breakdowns.'
                : 'Track your personal test progression, score summaries, and question answers.'}
          </p>
        </div>

        {/* Mock / Contest Tabs */}
        <div className="inline-flex items-center rounded-xl bg-slate-100 p-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => handleTypeChange(AttemptType.MOCK)}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              !isContest
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Mock Tests
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange(AttemptType.CONTEST)}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              isContest
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Contests
          </button>
        </div>
      </div>

      <AttemptFilterBar
        tests={testOptions}
        selectedTestId={selectedTestId}
        selectedSetId={selectedSetId}
        availableSets={availableSets}
        sortOrder={sortOrder}
        isContest={isContest}
        onTestChange={handleTestChange}
        onSetChange={setSelectedSetId}
        onSortChange={setSortOrder}
      />

      <div className="space-y-3">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <Card key={n} className="h-28 animate-pulse bg-slate-100 rounded-2xl border-none" />
            ))}
          </div>
        ) : isError ? (
          <Card className="rounded-2xl border-rose-200 bg-rose-50/50 p-8 text-center">
            <p className="text-xs font-semibold text-rose-600">
              Failed to load attempt history. Please try refreshing.
            </p>
          </Card>
        ) : filteredAttempts.length === 0 ? (
          <Card className="rounded-2xl border-dashed border-slate-200 p-12 text-center">
            <p className="text-xs font-semibold text-slate-500">
              {isContest
                ? 'No completed contest attempts match your selected criteria.'
                : 'No completed test attempts match your selected criteria.'}
            </p>
          </Card>
        ) : (
          filteredAttempts.map((item) => (
            <AttemptSummaryCard
              key={item.attempt_id}
              item={item}
              isOrg={isOrg}
              onInspect={() =>
                navigate(`${attemptsBasePath}/${item.attempt_id}`, {
                  state: { attemptSummary: item },
                })
              }
            />
          ))
        )}
      </div>
    </div>
  )
}