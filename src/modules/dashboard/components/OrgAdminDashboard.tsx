import { useNavigate } from 'react-router-dom'
import {
  Users,
  FolderKanban,
  TrendingUp,
  CreditCard,
  UserPlus,
  AlertTriangle,
  Loader2,
  RefreshCw,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useOrgOverviewQuery } from '../api/useDashboardQueries'
import type { OrgOverviewKpis } from '../types/dashboard.types'

const EMPTY_ORG_KPIS: OrgOverviewKpis = {
  usedSeats: 0,
  totalSeats: 0,
  publishedTestSets: 0,
  activeModulesCount: 0,
  cohortAvgScore: 0,
  cohortScoreDelta: 0,
  planName: 'Free Tier',
  renewsInDays: 0,
}

interface OrgAdminDashboardProps {
  adminOrgId?: string
}

export function OrgAdminDashboard({ adminOrgId }: OrgAdminDashboardProps) {
  const navigate = useNavigate()
  const { data, isLoading, isError, refetch } = useOrgOverviewQuery(adminOrgId)

  const kpis = data?.kpis ?? EMPTY_ORG_KPIS
  const activeModules = data?.activeModules ?? []
  const atRiskStudents = data?.atRiskStudents ?? []
  const liveAttempts = data?.liveAttempts ?? []

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center text-slate-400">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    )
  }

  if (isError) {
    return (
      <Card className="rounded-2xl border-rose-200/80 bg-white p-6 text-center">
        <p className="text-sm font-semibold text-slate-900">Failed to load organization overview</p>
        <p className="mt-1 text-xs text-slate-500">Please check your connection and try again.</p>
        <Button
          size="sm"
          variant="outline"
          onClick={() => refetch()}
          className="mt-4 gap-1.5 rounded-xl text-xs font-semibold cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Retry
        </Button>
      </Card>
    )
  }

  const isSeatLimitReached = kpis.totalSeats > 0 && kpis.usedSeats >= kpis.totalSeats

  const seatUsagePercent =
    kpis.totalSeats > 0
      ? Math.min(100, Number(((kpis.usedSeats / kpis.totalSeats) * 100).toFixed(1)))
      : 0

  const kpiCards = [
    {
      label: 'Active Seats',
      value: `${kpis.usedSeats} / ${kpis.totalSeats} Used`,
      sub: `${seatUsagePercent}% seat capacity reached`,
      subCls: 'text-slate-500',
      progress: seatUsagePercent,
      icon: Users,
      iconCls: 'text-indigo-600 bg-indigo-50',
    },
    {
      label: 'Published TestSets',
      value: `${kpis.publishedTestSets} Sets`,
      sub: `Across ${kpis.activeModulesCount} Active Modules`,
      subCls: 'text-slate-500',
      icon: FolderKanban,
      iconCls: 'text-blue-600 bg-blue-50',
    },
    {
      label: 'Cohort Avg. Score',
      value: `${kpis.cohortAvgScore}%`,
      sub: `${kpis.cohortScoreDelta >= 0 ? '+' : ''}${kpis.cohortScoreDelta}% from last mock cycle`,
      subCls: kpis.cohortScoreDelta >= 0 ? 'text-emerald-600 font-medium' : 'text-rose-600 font-medium',
      icon: TrendingUp,
      iconCls: 'text-emerald-600 bg-emerald-50',
    },
    {
      label: 'Plan Status',
      value: kpis.planName,
      sub: kpis.renewsInDays > 0 ? `Renews in ${kpis.renewsInDays} days` : 'No active renewal scheduled',
      subCls: 'text-slate-500',
      icon: CreditCard,
      iconCls: 'text-purple-600 bg-purple-50',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">Organization Dashboard</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitor candidate attempts, test completion rates, and seat utilization.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button
            onClick={() => navigate('/dashboard/students')}
            disabled={isSeatLimitReached}
            title={
              isSeatLimitReached
                ? 'Seat capacity reached. Upgrade your plan to invite more students.'
                : undefined
            }
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 rounded-xl border-slate-200 text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            <UserPlus className="h-3.5 w-3.5" /> Invite Students
          </Button>
          <Button
            onClick={() => navigate('/dashboard/tests')}
            size="sm"
            className="h-9 gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
          >
            <FolderKanban className="h-3.5 w-3.5" /> Manage Tests
          </Button>
        </div>
      </div>

      {/* Top Metrics Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map(({ label, value, sub, subCls, progress, icon: Icon, iconCls }) => (
          <Card key={label} className="rounded-2xl border-slate-200/80 shadow-xs bg-white">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {label}
              </CardTitle>
              <div className={`p-2 rounded-xl ${iconCls}`}>
                <Icon className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{value}</div>
              {progress !== undefined && <Progress value={progress} className="mt-2 h-1.5 bg-slate-100" />}
              <p className={`mt-1 text-xs ${subCls}`}>{sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Split: Active Modules & At-Risk Outliers */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 rounded-2xl border-slate-200/80 shadow-xs bg-white">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-sm font-bold text-slate-900">Active Modules & Engagement</CardTitle>
              <CardDescription className="text-xs text-slate-500">Live student submission velocity</CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/dashboard/tests')}
              className="text-xs rounded-xl border-slate-200 cursor-pointer"
            >
              Manage Content
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-slate-100">
                  <TableHead className="text-xs">Module Name</TableHead>
                  <TableHead className="text-xs">TestSets</TableHead>
                  <TableHead className="text-xs">Submissions</TableHead>
                  <TableHead className="text-xs">Avg. Score</TableHead>
                  <TableHead className="text-right text-xs">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {activeModules.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-8 text-center text-xs text-slate-400">
                      No active modules yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  activeModules.map((mod) => {
                    const scoreCls =
                      mod.avgScorePercent >= 70
                        ? 'text-emerald-600'
                        : mod.avgScorePercent >= 50
                          ? 'text-amber-600'
                          : 'text-rose-600'
                    return (
                      <TableRow key={mod.id} className="border-slate-100">
                        <TableCell className="font-semibold text-xs text-slate-900">{mod.title}</TableCell>
                        <TableCell className="text-xs text-slate-600">{mod.testSetsCount} Sets</TableCell>
                        <TableCell className="text-xs text-slate-600">
                          {mod.submissionsCount.toLocaleString('en-IN')}
                        </TableCell>
                        <TableCell className={`font-semibold text-xs ${scoreCls}`}>
                          {mod.avgScorePercent}%
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            onClick={() =>
                              navigate(`/dashboard/tests/${mod.id}`, {
                                state: { testName: mod.title },
                              })
                            }
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                          >
                            View Sets
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* At-Risk Outliers */}
        <Card className="rounded-2xl border-slate-200/80 shadow-xs bg-white">
          <CardHeader>
            <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500" /> Outlier Alert
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Students scoring less than 40% on recent tests
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {atRiskStudents.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400">No at-risk students flagged.</p>
            ) : (
              atRiskStudents.map((st) => (
                <div
                  key={st.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 p-2.5 bg-slate-50/50"
                >
                  <div>
                    <p className="text-xs font-semibold text-slate-900">{st.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {st.testTitle} • {st.scorePercent}% Score
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate('/dashboard/students')}
                    className="h-7 text-xs font-semibold text-indigo-600 cursor-pointer"
                  >
                    Profile
                  </Button>
                </div>
              ))
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/dashboard/students')}
              className="w-full text-xs font-semibold rounded-xl border-slate-200 mt-1 cursor-pointer"
            >
              View All At-Risk Students
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Live Attempt Stream Table */}
      <Card className="rounded-2xl border-slate-200/80 shadow-xs bg-white">
        <CardHeader>
          <CardTitle className="text-sm font-bold text-slate-900">Live Attempt Stream</CardTitle>
          <CardDescription className="text-xs text-slate-500">
            Real-time submissions across all organization tests
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-slate-100">
                <TableHead className="text-xs">Student</TableHead>
                <TableHead className="text-xs">TestSet</TableHead>
                <TableHead className="text-xs">Attempt Type</TableHead>
                <TableHead className="text-xs">Score</TableHead>
                <TableHead className="text-xs">Time</TableHead>
                <TableHead className="text-right text-xs">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {liveAttempts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-xs text-slate-400">
                    No recent attempts recorded yet.
                  </TableCell>
                </TableRow>
              ) : (
                liveAttempts.map((attempt) => (
                  <TableRow key={attempt.id} className="border-slate-100">
                    <TableCell className="font-semibold text-xs text-slate-900">{attempt.studentName}</TableCell>
                    <TableCell className="text-xs text-slate-600">{attempt.testTitle}</TableCell>
                    <TableCell>
                      {attempt.isFirstAttempt ? (
                        <Badge className="bg-indigo-50 text-indigo-700 border-0 text-[10px] font-bold">
                          1st Attempt (Ranked)
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="text-[10px]">
                          Retake #{attempt.attemptNumber}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="font-bold text-xs text-emerald-600">
                      {attempt.score} / {attempt.maxScore}
                    </TableCell>
                    <TableCell className="text-xs text-slate-400">{attempt.submittedAgo}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        onClick={() =>
                          navigate(`/dashboard/attempts/${attempt.id}`, {
                            state: {
                              attemptSummary: {
                                attempt_id: attempt.id,
                                test_id: '',
                                test_title: attempt.testTitle,
                                set_id: '',
                                set_name: attempt.testTitle,
                                student_id: '',
                                student_name: attempt.studentName,
                                student_email: '',
                                attempt_number: attempt.attemptNumber,
                                start_time: new Date().toISOString(),
                                end_time: new Date().toISOString(),
                                time_spent_seconds: 0,
                                score: attempt.score,
                                max_score: attempt.maxScore,
                                violation_score: 0,
                              },
                            },
                          })
                        }
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs font-semibold text-slate-600 cursor-pointer"
                      >
                        View Paper
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}