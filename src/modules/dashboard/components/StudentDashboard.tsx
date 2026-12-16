import { useNavigate } from 'react-router-dom'
import {
  PlayCircle,
  Clock,
  Trophy,
  Target,
  FolderCheck,
  CreditCard,
  AlertTriangle,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
  Sparkles,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'

// 1. Clean Backend Data Contracts (Single GET /dashboard/student payload)
export interface LiveContestBanner {
  contestId: string
  title: string
  status: 'LIVE' | 'UPCOMING'
  timeLabel: string
  durationMinutes: number
  totalQuestions: number
  negativeMarking: number
}

export interface StudentKpis {
  orgRank: number | null
  totalStudents: number
  topPercentile: number
  avgAccuracy: number
  accuracyDelta: number
  completedSets: number
  totalAvailableSets: number
  activeTestsCount: number
  planName: string
  quotaUsed: number
  quotaLimit: number | null // null or -1 = Unlimited, > 0 = Capped, 0 = Org Seat
}

export interface ActiveTestProgress {
  testId: string
  testTitle: string
  completedSets: number
  totalSets: number
  avgAccuracy?: number
  nextSetTitle?: string
}

export interface RecommendedTestSet {
  testId: string
  testTitle: string
  setId: string
  setName: string
  durationMinutes: number
  totalQuestions: number
}

export interface TestAccuracyStat {
  testId: string
  testTitle: string
  accuracy: number
  attemptsCount: number
}

export interface RecentResultSummary {
  attemptId: string
  testId?: string
  testTitle?: string
  setId?: string
  setName: string
  mode?: 'PRACTICE' | 'CONTEST'
  score: number
  maxScore: number
  accuracy: number
  attemptNumber: number
  officialRank?: string | null
  date: string
}

export interface StudentDashboardData {
  liveTest?: LiveContestBanner | null
  kpis: StudentKpis
  tests: ActiveTestProgress[]
  recommendedSets: RecommendedTestSet[]
  testAccuracies: TestAccuracyStat[]
  recentResults: RecentResultSummary[]
}

export const DEMO_STUDENT_DATA: StudentDashboardData = {
  liveTest: null, // Renders nothing when no contest is active/upcoming
  kpis: {
    orgRank: 14,
    totalStudents: 420,
    topPercentile: 3.3,
    avgAccuracy: 78.4,
    accuracyDelta: 4.2,
    completedSets: 14,
    totalAvailableSets: 24,
    activeTestsCount: 4,
    planName: 'Pro Plan',
    quotaUsed: 14,
    quotaLimit: null,
  },
  tests: [
    {
      testId: 'test-gk-01',
      testTitle: 'General Knowledge',
      completedSets: 4,
      totalSets: 6,
      nextSetTitle: 'India General Knowledge Quiz - 5',
    },
    {
      testId: 'test-apt-01',
      testTitle: 'Aptitude & Reasoning',
      completedSets: 3,
      totalSets: 5,
      nextSetTitle: 'Quantitative & Logical Reasoning Set 04',
    },
    {
      testId: 'test-cn-01',
      testTitle: 'Computer Networks & OS',
      completedSets: 5,
      totalSets: 5,
      avgAccuracy: 86.5,
    },
  ],
  testAccuracies: [
    { testId: 'test-gk-01', testTitle: 'General Knowledge', accuracy: 48, attemptsCount: 4 },
    { testId: 'test-apt-01', testTitle: 'Aptitude & Reasoning', accuracy: 67, attemptsCount: 3 },
    { testId: 'test-dbms-01', testTitle: 'Database Management', accuracy: 79, attemptsCount: 3 },
    { testId: 'test-cn-01', testTitle: 'Computer Networks & OS', accuracy: 87, attemptsCount: 5 },
  ],
  recommendedSets: [
    {
      testId: 'test-gk-01',
      testTitle: 'General Knowledge',
      setId: 'set-gk-05',
      setName: 'India General Knowledge Quiz - 5',
      durationMinutes: 30,
      totalQuestions: 25,
    },
    {
      testId: 'test-apt-01',
      testTitle: 'Aptitude & Reasoning',
      setId: 'set-apt-04',
      setName: 'Quantitative & Logical Reasoning Set 04',
      durationMinutes: 45,
      totalQuestions: 40,
    },
    {
      testId: 'test-cn-01',
      testTitle: 'Computer Networks & OS',
      setId: 'set-cn-06',
      setName: 'Process Synchronization & Deadlocks',
      durationMinutes: 40,
      totalQuestions: 30,
    },
  ],
  recentResults: [
    {
      attemptId: 'att-103',
      setName: 'All-India Full Length Contest 03',
      mode: 'CONTEST',
      score: 76.5,
      maxScore: 100,
      accuracy: 77,
      attemptNumber: 1,
      officialRank: '#14',
      date: '14 Dec 2026',
    },
    {
      attemptId: 'att-102',
      testId: 'test-gk-01',
      testTitle: 'General Knowledge',
      setId: 'set-gk-04',
      setName: 'India General Knowledge Quiz - 4',
      mode: 'PRACTICE',
      score: 12.5,
      maxScore: 25,
      accuracy: 50,
      attemptNumber: 1,
      officialRank: null,
      date: '12 Dec 2026',
    },
    {
      attemptId: 'att-101',
      testId: 'test-cn-01',
      testTitle: 'Computer Networks & OS',
      setId: 'set-cn-05',
      setName: 'TCP/IP & Routing Protocols',
      mode: 'PRACTICE',
      score: 44,
      maxScore: 50,
      accuracy: 88,
      attemptNumber: 1,
      officialRank: null,
      date: '09 Dec 2026',
    },
  ],
}

interface StudentDashboardProps {
  data?: StudentDashboardData
  onStartContest?: (contestId: string) => void
  onStartTestSet?: (testId: string, setId: string) => void
}

export function StudentDashboard({
  data = DEMO_STUDENT_DATA,
  onStartContest,
  onStartTestSet,
}: StudentDashboardProps) {
  const navigate = useNavigate()
  const { liveTest, kpis, tests, recommendedSets, testAccuracies, recentResults } = data

  const isUnlimitedQuota = kpis.quotaLimit === null || kpis.quotaLimit === -1
  const hasFiniteQuota = typeof kpis.quotaLimit === 'number' && kpis.quotaLimit > 0
  const remainingQuota = hasFiniteQuota ? kpis.quotaLimit! - kpis.quotaUsed : Infinity
  const isLowQuota = hasFiniteQuota && remainingQuota <= 2
  const quotaPercent = hasFiniteQuota
    ? Math.min(100, Number(((kpis.quotaUsed / kpis.quotaLimit!) * 100).toFixed(1)))
    : undefined

  const kpiCards = [
    {
      id: 'rank',
      label: 'Org Rank',
      value: kpis.orgRank ? `#${kpis.orgRank}` : 'Unranked',
      sub:
        kpis.orgRank && kpis.totalStudents > 0
          ? `Top ${kpis.topPercentile}% of ${kpis.totalStudents} Students`
          : 'Complete a contest to rank',
      subCls: 'text-slate-500',
      progress: undefined as number | undefined,
      icon: Trophy,
      iconCls: 'text-amber-500 bg-amber-50',
      onClick: () => navigate('/student/leaderboards'),
    },
    {
      id: 'accuracy',
      label: 'Avg. Accuracy',
      value: `${kpis.avgAccuracy}%`,
      sub:
        kpis.accuracyDelta !== 0
          ? `${kpis.accuracyDelta >= 0 ? '+' : ''}${kpis.accuracyDelta}% from last week`
          : 'Across 1st attempts',
      subCls:
        kpis.accuracyDelta > 0
          ? 'text-emerald-600 font-medium'
          : kpis.accuracyDelta < 0
            ? 'text-rose-600 font-medium'
            : 'text-slate-500',
      progress: undefined as number | undefined,
      icon: Target,
      iconCls: 'text-emerald-500 bg-emerald-50',
    },
    {
      id: 'completed',
      label: 'Exams Completed',
      value: `${kpis.completedSets} / ${kpis.totalAvailableSets}`,
      sub: `Across ${kpis.activeTestsCount} Active Tests`,
      subCls: 'text-slate-500',
      progress: undefined as number | undefined,
      icon: FolderCheck,
      iconCls: 'text-blue-500 bg-blue-50',
      onClick: () => navigate('/student/tests'),
    },
    {
      id: 'plan',
      label: 'Current Plan',
      value: kpis.planName || 'Free Tier',
      sub: isUnlimitedQuota
        ? 'Unlimited TestSets • Active'
        : hasFiniteQuota
          ? isLowQuota
            ? `${kpis.quotaUsed} / ${kpis.quotaLimit} used • ${remainingQuota} left`
            : `${kpis.quotaUsed} / ${kpis.quotaLimit} TestSets used`
          : 'Organization seat access',
      subCls: isLowQuota ? 'text-amber-600 font-medium' : 'text-slate-500',
      progress: quotaPercent,
      icon: CreditCard,
      iconCls: isLowQuota ? 'text-amber-600 bg-amber-50' : 'text-purple-600 bg-purple-50',
      onClick: () => navigate('/student/plans'),
    },
  ]

  const lowestAccuracyTest = testAccuracies.length > 0 ? testAccuracies[0] : null

  return (
    <div className="space-y-6">
      {/* 1. Direct Live / Upcoming Contest Banner (Hidden completely when liveTest is null) */}
      {liveTest && (
        <div className="rounded-2xl border border-indigo-100 bg-linear-to-r from-indigo-500/10 via-white to-white p-6 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                className={`text-[10px] font-bold uppercase tracking-wider ${
                  liveTest.status === 'LIVE' ? 'bg-indigo-600' : 'bg-amber-600'
                }`}
              >
                {liveTest.status === 'LIVE' ? 'Live Contest' : 'Upcoming Contest'}
              </Badge>
              <span className="flex items-center text-xs font-semibold text-slate-500">
                <Clock className="mr-1 h-3.5 w-3.5 text-indigo-500" /> {liveTest.timeLabel}
              </span>
            </div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">{liveTest.title}</h2>
            <p className="text-xs text-slate-500">
              {liveTest.totalQuestions} Questions • {liveTest.durationMinutes} Minutes • Negative
              Marking (-{liveTest.negativeMarking})
            </p>
          </div>
          <Button
            disabled={liveTest.status !== 'LIVE'}
            onClick={() =>
              onStartContest
                ? onStartContest(liveTest.contestId)
                : navigate(`/student/contests/${liveTest.contestId}`)
            }
            className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-5 h-11 font-semibold text-xs cursor-pointer transition-all shrink-0"
          >
            <PlayCircle className="h-4 w-4" />
            {liveTest.status === 'LIVE' ? 'Start Contest Now' : 'Starts Soon'}
          </Button>
        </div>
      )}

      {/* 2. Top 4 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map(({ id, label, value, sub, subCls, progress, icon: Icon, iconCls, onClick }) => (
          <Card
            key={id}
            onClick={onClick}
            className={`rounded-2xl border-slate-200/80 shadow-xs bg-white ${
              onClick ? 'cursor-pointer hover:border-indigo-200 transition-colors' : ''
            }`}
          >
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {label}
              </CardTitle>
              <div className={`p-2 rounded-xl ${iconCls}`}>
                <Icon className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900 tracking-tight">{value}</div>
              {progress !== undefined && (
                <Progress value={progress} className="mt-2 h-1.5 bg-slate-100" />
              )}
              <p className={`mt-1 text-xs ${subCls}`}>{sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 3. Row 3: Active Tests (Practice Only, 2 cols) + Weakest Tests (1 col) */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 rounded-2xl border-slate-200/80 shadow-xs bg-white">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <div>
              <CardTitle className="text-sm font-bold text-slate-900">Active Tests</CardTitle>
              <CardDescription className="text-xs text-slate-500">
                Continue your assigned practice series
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/student/tests')}
              className="text-xs text-indigo-600 font-semibold gap-1 cursor-pointer"
            >
              All Tests <ArrowRight className="h-3 w-3" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {tests.length === 0 ? (
              <div className="py-10 text-center space-y-1">
                <p className="text-xs font-semibold text-slate-600">No tests assigned yet</p>
                <p className="text-[11px] text-slate-400">
                  Open the test catalog to explore available practice series.
                </p>
              </div>
            ) : (
              tests.slice(0, 3).map((test) => {
                const isCompleted = test.totalSets > 0 && test.completedSets >= test.totalSets
                const progress =
                  test.totalSets > 0
                    ? Math.min(100, Math.round((test.completedSets / test.totalSets) * 100))
                    : 0

                return (
                  <div
                    key={test.testId}
                    className="rounded-xl border border-slate-100 p-4 bg-slate-50/50 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h4 className="text-xs font-bold text-slate-900">{test.testTitle}</h4>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {test.completedSets} of {test.totalSets} TestSets Completed
                        </p>
                      </div>
                      <Badge
                        variant="outline"
                        className={`text-[10px] font-bold ${
                          isCompleted
                            ? 'border-emerald-200 text-emerald-600 bg-emerald-50/50'
                            : 'border-slate-200 text-slate-600 bg-white'
                        }`}
                      >
                        {isCompleted ? 'Completed' : `${progress}%`}
                      </Badge>
                    </div>

                    <Progress value={progress} className="h-1.5 bg-slate-200" />

                    <div className="flex items-center justify-between text-xs pt-0.5 gap-2">
                      <span className="text-[11px] text-slate-500 truncate">
                        {isCompleted ? (
                          <>
                            Avg. Accuracy:{' '}
                            <strong className="text-slate-700">{test.avgAccuracy ?? 0}%</strong>
                          </>
                        ) : test.nextSetTitle ? (
                          <>
                            Up Next: <strong className="text-slate-700">{test.nextSetTitle}</strong>
                          </>
                        ) : (
                          'Open test to view TestSets'
                        )}
                      </span>
                      <Button
                        onClick={() =>
                          navigate(`/student/tests/${test.testId}`, {
                            state: { testName: test.testTitle },
                          })
                        }
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 cursor-pointer gap-1 shrink-0"
                      >
                        {isCompleted ? (
                          <>
                            <RotateCcw className="h-3 w-3" /> Open
                          </>
                        ) : (
                          <>
                            Continue <ArrowRight className="h-3 w-3" />
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                )
              })
            )}
          </CardContent>
        </Card>

        {/* Weakest Tests Breakdown (1 col) */}
        <Card className="rounded-2xl border-slate-200/80 shadow-xs bg-white flex flex-col justify-between">
          <div>
            <CardHeader>
              <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-500" /> Weakest Tests
              </CardTitle>
              <CardDescription className="text-xs text-slate-500">
                Tests with your lowest average accuracy
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {testAccuracies.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-400">
                  Complete a test to see where you need the most practice.
                </p>
              ) : (
                testAccuracies.slice(0, 4).map((item) => {
                  const accuracyColor =
                    item.accuracy >= 75
                      ? 'text-emerald-600'
                      : item.accuracy >= 50
                        ? 'text-amber-500'
                        : 'text-rose-500'

                  return (
                    <div key={item.testId} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-medium gap-2">
                        <span className="text-slate-700 truncate">{item.testTitle}</span>
                        <span className="shrink-0 text-[11px] text-slate-400">
                          ({item.attemptsCount} {item.attemptsCount === 1 ? 'Set' : 'Sets'}){' '}
                          <strong className={`font-bold ${accuracyColor}`}>{item.accuracy}%</strong>
                        </span>
                      </div>
                      <Progress value={item.accuracy} className="h-1.5 bg-slate-100" />
                    </div>
                  )
                })
              )}
            </CardContent>
          </div>

          <CardContent className="pt-0">
            <Button
              variant="outline"
              onClick={() =>
                lowestAccuracyTest
                  ? navigate(`/student/tests/${lowestAccuracyTest.testId}`, {
                      state: { testName: lowestAccuracyTest.testTitle },
                    })
                  : navigate('/student/tests')
              }
              className="w-full text-xs font-semibold rounded-xl border-slate-200 cursor-pointer"
            >
              {lowestAccuracyTest
                ? `Practice ${lowestAccuracyTest.testTitle}`
                : 'Browse Tests'}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* 4. Row 4: Recommended Practice TestSets (2 cols) + Compact Recent Results (1 col) */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 rounded-2xl border-slate-200/80 shadow-xs bg-white">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <div>
              <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-indigo-600" /> Up Next: Recommended Exams
              </CardTitle>
              <CardDescription className="text-xs text-slate-500">
                Unattempted practice TestSets ready to take
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {recommendedSets.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">
                You are caught up on all recommended practice exams.
              </p>
            ) : (
              recommendedSets.slice(0, 3).map((set) => (
                <div
                  key={set.setId}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-100 p-3.5 hover:border-indigo-100 transition-colors"
                >
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">{set.setName}</p>
                    <p className="text-[11px] text-slate-500">
                      {set.testTitle} • {set.totalQuestions} Qs • {set.durationMinutes} mins
                    </p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() =>
                      onStartTestSet
                        ? onStartTestSet(set.testId, set.setId)
                        : navigate(`/student/tests/${set.testId}`, {
                            state: { testName: set.testTitle },
                          })
                    }
                    className="h-8 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold gap-1.5 shrink-0 cursor-pointer"
                  >
                    <PlayCircle className="h-3.5 w-3.5" /> Start
                  </Button>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Compact Recent Results (3 latest across Practice & Direct Contests) */}
        <Card className="rounded-2xl border-slate-200/80 shadow-xs bg-white flex flex-col justify-between">
          <div>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Recent Results
                </CardTitle>
                <CardDescription className="text-xs text-slate-500">
                  Latest completed exams
                </CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/student/attempts')}
                className="text-xs text-indigo-600 font-semibold gap-1 cursor-pointer px-2"
              >
                All <ArrowRight className="h-3 w-3" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {recentResults.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-400">No completed exams yet.</p>
              ) : (
                recentResults.slice(0, 3).map((res) => {
                  const badgeCls =
                    res.accuracy >= 75
                      ? 'bg-emerald-50 text-emerald-700'
                      : res.accuracy >= 50
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-rose-50 text-rose-700'

                  return (
                    <div
                      key={res.attemptId}
                      onClick={() => navigate(`/student/attempts/${res.attemptId}`)}
                      className="rounded-xl border border-slate-100 p-3 hover:bg-slate-50 transition-colors cursor-pointer space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="text-xs font-bold text-slate-900 truncate">
                              {res.setName}
                            </p>
                            {res.mode === 'CONTEST' && (
                              <Badge className="bg-amber-50 text-amber-700 border border-amber-200 text-[9px] font-bold px-1 py-0 shrink-0">
                                Contest
                              </Badge>
                            )}
                          </div>
                          {res.testTitle && (
                            <p className="text-[11px] text-slate-400 truncate">{res.testTitle}</p>
                          )}
                        </div>
                        <Badge
                          variant="secondary"
                          className={`text-[10px] font-bold shrink-0 ${badgeCls}`}
                        >
                          {res.accuracy}%
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-0.5">
                        <span>
                          Score:{' '}
                          <strong className="text-slate-700">
                            {res.score} / {res.maxScore}
                          </strong>
                          {res.officialRank ? ` • Rank ${res.officialRank}` : ''}
                        </span>
                        <span className="text-slate-400">{res.date}</span>
                      </div>
                    </div>
                  )
                })
              )}
            </CardContent>
          </div>
        </Card>
      </div>
    </div>
  )
}