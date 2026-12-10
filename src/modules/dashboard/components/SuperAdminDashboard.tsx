import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Building2,
  Users2,
  IndianRupee,
  CheckCircle2,
  ArrowUpRight,
  CreditCard,
  AlertTriangle,
  Eye,
} from 'lucide-react'
import { OrgTransactionStatus } from '@/config/enums'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

export interface AdminOverviewResponse {
  kpis: {
    activeOrgs: number
    onHoldOrgs: number
    totalStudents: number
    newStudentsThisMonth: number
    monthlyRevenue: number
    paidTransactionsCount: number
    completedAttempts: number
    attemptsThisMonth: number
  }
  recentOrgs: {
    orgId: string
    name: string
    email: string
    planName: string
    status: 'ACTIVE' | 'ON_HOLD'
  }[]
  recentTransactions: {
    id: string
    payerName: string
    planName: string
    amount: number
    status: OrgTransactionStatus
    createdAt: string
  }[]
}

const TX_BADGE: Record<OrgTransactionStatus, { label: string; cls: string }> = {
  [OrgTransactionStatus.Pending]: { label: 'Pending', cls: 'bg-amber-50 text-amber-700' },
  [OrgTransactionStatus.Success]: { label: 'Success', cls: 'bg-emerald-50 text-emerald-700' },
  [OrgTransactionStatus.Failed]: { label: 'Failed', cls: 'bg-rose-50 text-rose-700' },
  [OrgTransactionStatus.Refunded]: { label: 'Refunded', cls: 'bg-slate-100 text-slate-700' },
}

const DEMO_OVERVIEW: AdminOverviewResponse = {
  kpis: {
    activeOrgs: 48,
    onHoldOrgs: 3,
    totalStudents: 18420,
    newStudentsThisMonth: 1240,
    monthlyRevenue: 842000,
    paidTransactionsCount: 112,
    completedAttempts: 14280,
    attemptsThisMonth: 2150,
  },
  recentOrgs: [
    { orgId: 'org-101', name: 'Apex Academy', email: 'admin@apex.edu', planName: 'Enterprise Annual', status: 'ACTIVE' },
    { orgId: 'org-102', name: 'Horizon Competitive Hub', email: 'ops@horizonhub.in', planName: 'Pro Monthly', status: 'ACTIVE' },
    { orgId: 'org-103', name: 'Scholars Point Institute', email: 'director@scholarspoint.org', planName: 'Starter Tier', status: 'ON_HOLD' },
  ],
  recentTransactions: [
    { id: 'TXN-9841', payerName: 'Scholars Point Institute', planName: 'Pro Monthly Renewal', amount: 14999, status: OrgTransactionStatus.Failed, createdAt: '10 Dec 2026' },
    { id: 'TXN-9840', payerName: 'Apex Academy', planName: 'Seat Add-on (+100)', amount: 9500, status: OrgTransactionStatus.Success, createdAt: '10 Dec 2026' },
    { id: 'TXN-9839', payerName: 'BrightMinds Coaching', planName: 'Enterprise Annual', amount: 45000, status: OrgTransactionStatus.Pending, createdAt: '09 Dec 2026' },
    { id: 'TXN-9838', payerName: 'Nalanda Test Prep', planName: 'Pro Monthly', amount: 14999, status: OrgTransactionStatus.Refunded, createdAt: '08 Dec 2026' },
  ],
}

export function SuperAdminDashboard() {
  const navigate = useNavigate()
  const [txFilter, setTxFilter] = useState<'ALL' | 'FAILED'>('ALL')

  // Later: replace DEMO_OVERVIEW with your query/fetch result matching AdminOverviewResponse
  const { kpis, recentOrgs, recentTransactions } = DEMO_OVERVIEW

  const visibleTx = useMemo(
    () =>
      txFilter === 'FAILED'
        ? recentTransactions.filter((t) => t.status === OrgTransactionStatus.Failed)
        : recentTransactions,
    [recentTransactions, txFilter],
  )

  const kpiCards = [
    { label: 'Active Organizations', value: kpis.activeOrgs, sub: `${kpis.onHoldOrgs} on hold / inactive`, subCls: 'text-amber-600 font-medium', icon: Building2, iconCls: 'bg-indigo-50 text-indigo-600' },
    { label: 'Platform Students', value: kpis.totalStudents.toLocaleString('en-IN'), sub: `+${kpis.newStudentsThisMonth.toLocaleString('en-IN')} this month`, subCls: 'text-emerald-600 font-medium', icon: Users2, iconCls: 'bg-blue-50 text-blue-600' },
    { label: 'Monthly Revenue', value: `₹ ${kpis.monthlyRevenue.toLocaleString('en-IN')}`, sub: `${kpis.paidTransactionsCount} paid transactions`, subCls: 'text-slate-500', icon: IndianRupee, iconCls: 'bg-emerald-50 text-emerald-600' },
    { label: 'Completed Attempts', value: kpis.completedAttempts.toLocaleString('en-IN'), sub: `+${kpis.attemptsThisMonth.toLocaleString('en-IN')} this month`, subCls: 'text-emerald-600 font-medium', icon: CheckCircle2, iconCls: 'bg-amber-50 text-amber-600' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">Platform Overview</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Cross-tenant growth, subscription revenue, and recent payment activity.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/admin/organizations')}
            className="rounded-xl text-xs font-semibold h-9 px-3.5 border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            All Organizations
          </Button>
          <Button
            size="sm"
            onClick={() => navigate('/admin/plans')}
            className="gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold h-9 px-4 cursor-pointer"
          >
            <CreditCard className="h-3.5 w-3.5" /> Manage Plans
          </Button>
        </div>
      </div>

      {/* 4 Core KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map(({ label, value, sub, subCls, icon: Icon, iconCls }) => (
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
              <p className={`mt-1 text-xs ${subCls}`}>{sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Bottom Split */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Organizations */}
        <Card className="rounded-2xl border-slate-200/80 shadow-xs bg-white">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-sm font-bold text-slate-900">Recent Organizations</CardTitle>
              <CardDescription className="text-xs text-slate-500">
                Click any institute to inspect tests, students, and billing
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/admin/organizations')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 gap-1 h-8 px-2.5 cursor-pointer"
            >
              View All <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-slate-100">
                  <TableHead className="text-xs">Organization</TableHead>
                  <TableHead className="text-xs">Plan</TableHead>
                  <TableHead className="text-xs">Status</TableHead>
                  <TableHead className="text-right text-xs">Inspect</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentOrgs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="py-8 text-center text-xs text-slate-400">
                      No organizations found.
                    </TableCell>
                  </TableRow>
                ) : (
                  recentOrgs.map((org) => (
                    <TableRow
                      key={org.orgId}
                      onClick={() => navigate(`/admin/organizations/${org.orgId}`)}
                      className="border-slate-100 hover:bg-slate-50/80 cursor-pointer"
                    >
                      <TableCell>
                        <div className="font-semibold text-xs text-slate-900">{org.name}</div>
                        <div className="text-[11px] text-slate-400">{org.email}</div>
                      </TableCell>
                      <TableCell className="text-xs text-slate-600">{org.planName}</TableCell>
                      <TableCell>
                        <Badge
                          className={`border-0 text-[10px] font-bold ${
                            org.status === 'ON_HOLD'
                              ? 'bg-rose-50 text-rose-700'
                              : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {org.status === 'ON_HOLD' ? 'On Hold' : 'Active'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:text-indigo-600">
                          <Eye className="h-3.5 w-3.5" />
                        </span>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Recent & Failed Payments */}
        <Card className="rounded-2xl border-slate-200/80 shadow-xs bg-white">
          <CardHeader className="flex flex-row items-center justify-between pb-3 gap-2">
            <div>
              <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-rose-500" />
                Recent & Failed Payments
              </CardTitle>
              <CardDescription className="text-xs text-slate-500">
                Latest Razorpay checkouts across tenants
              </CardDescription>
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                variant={txFilter === 'FAILED' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setTxFilter((prev) => (prev === 'FAILED' ? 'ALL' : 'FAILED'))}
                className="text-[11px] font-semibold h-7 px-2.5 rounded-lg cursor-pointer"
              >
                {txFilter === 'FAILED' ? 'Showing Failed' : 'Failed Only'}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/admin/transactions')}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 gap-1 h-8 px-2.5 cursor-pointer"
              >
                All <ArrowUpRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-slate-100">
                  <TableHead className="text-xs">Payer</TableHead>
                  <TableHead className="text-xs">Amount</TableHead>
                  <TableHead className="text-xs">Status</TableHead>
                  <TableHead className="text-right text-xs">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleTx.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="py-8 text-center text-xs text-slate-400">
                      {txFilter === 'FAILED' ? 'No failed transactions found.' : 'No recent transactions.'}
                    </TableCell>
                  </TableRow>
                ) : (
                  visibleTx.map((tx) => {
                    const badge = TX_BADGE[tx.status]
                    return (
                      <TableRow
                        key={tx.id}
                        onClick={() => navigate('/admin/transactions')}
                        className="border-slate-100 hover:bg-slate-50/80 cursor-pointer"
                      >
                        <TableCell>
                          <div className="font-semibold text-xs text-slate-900">{tx.payerName}</div>
                          <div className="text-[11px] text-slate-400">{tx.planName}</div>
                        </TableCell>
                        <TableCell className="text-xs font-semibold text-slate-900">
                          ₹ {tx.amount.toLocaleString('en-IN')}
                        </TableCell>
                        <TableCell>
                          <Badge className={`border-0 text-[10px] font-bold ${badge.cls}`}>
                            {badge.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right text-[11px] text-slate-500">
                          {tx.createdAt}
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}