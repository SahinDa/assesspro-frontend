import { useState, useMemo } from 'react';
import { CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import TransactionsTable from '../components/TransactionsTable';
import { UserRole, type UserRoleType } from '../utils/subscriptionValidation';
import {
  useAllPlatformTransactionsQuery,
  useOrgPlatformTransactionsQuery,
  useOrgStudentsTransactionsQuery,
  useOneStudentTransactionsQuery,
} from '../api/useTransactionsQuery';

const PAGE_LIMIT = 10;

interface PaginationFooterProps {
  offset: number;
  limit: number;
  total: number;
  hasMore: boolean;
  isFetching?: boolean;
  onPageChange: (newOffset: number) => void;
}

function PaginationFooter({
  offset,
  limit,
  total,
  hasMore,
  isFetching,
  onPageChange,
}: PaginationFooterProps) {
  if (total <= limit && offset === 0) return null;

  const start = total === 0 ? 0 : offset + 1;
  const end = Math.min(offset + limit, total);

  return (
    <div className="flex items-center justify-between pt-2 text-xs text-muted-foreground">
      <span>
        Showing <strong className="text-foreground">{start}</strong>–
        <strong className="text-foreground">{end}</strong> of{' '}
        <strong className="text-foreground">{total}</strong>
      </span>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          className="h-8 text-xs font-semibold"
          disabled={offset === 0 || isFetching}
          onClick={() => onPageChange(Math.max(0, offset - limit))}
        >
          <ChevronLeft className="h-3.5 w-3.5 mr-1" />
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="h-8 text-xs font-semibold"
          disabled={!hasMore || isFetching}
          onClick={() => onPageChange(offset + limit)}
        >
          Next
          <ChevronRight className="h-3.5 w-3.5 ml-1" />
        </Button>
      </div>
    </div>
  );
}

interface TransactionsViewProps {
  userRole?: UserRoleType;
  currentUserId?: string;
  currentOrgId?: string;
}

export default function TransactionsView({
  userRole = UserRole.ORGANIZATION,
  currentUserId,
  currentOrgId,
}: TransactionsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');

  // Independent offsets per role/tab
  const [studentOffset, setStudentOffset] = useState(0);
  const [orgStudentsOffset, setOrgStudentsOffset] = useState(0);
  const [orgPlatformOffset, setOrgPlatformOffset] = useState(0);
  const [adminPlatformOffset, setAdminPlatformOffset] = useState(0);

  const isStudent = userRole === UserRole.STUDENT;
  const isAdmin = userRole === UserRole.ADMIN;
  const isAdminGlobal = isAdmin && !currentOrgId;
  const isOrgScoped =
    userRole === UserRole.ORGANIZATION || (isAdmin && Boolean(currentOrgId));

  // 1. Student: fetch only this student's transactions under the active org
  const studentTxsQuery = useOneStudentTransactionsQuery(
    currentUserId,
    currentOrgId,
    { limit: PAGE_LIMIT, offset: studentOffset, enabled: isStudent },
  );

  // 2. Organization (or Superadmin inspecting a specific org): fetch student + org platform transactions
  const orgStudentsTxsQuery = useOrgStudentsTransactionsQuery(currentOrgId, {
    limit: PAGE_LIMIT,
    offset: orgStudentsOffset,
    enabled: isOrgScoped,
  });
  const orgPlatformTxsQuery = useOrgPlatformTransactionsQuery(currentOrgId, {
    limit: PAGE_LIMIT,
    offset: orgPlatformOffset,
    enabled: isOrgScoped,
  });

  // 3. Admin Global: fetch all platform-wide B2B transactions
  const allPlatformTxsQuery = useAllPlatformTransactionsQuery({
    limit: PAGE_LIMIT,
    offset: adminPlatformOffset,
    enabled: isAdminGlobal,
  });

  // Search filter for Organization's Student Payments tab (within current page)
  const filteredManagedStudentTransactions = useMemo(() => {
    const list = orgStudentsTxsQuery.data?.items ?? [];
    if (!searchQuery.trim()) return list;

    const q = searchQuery.toLowerCase();
    return list.filter(
      (tx) =>
        tx.plan_name.toLowerCase().includes(q) ||
        (tx.gateway_order_id &&
          tx.gateway_order_id.toLowerCase().includes(q)),
    );
  }, [orgStudentsTxsQuery.data?.items, searchQuery]);

  // Search filter for Admin's Platform Ledger (within current page)
  const filteredAdminPlatformTransactions = useMemo(() => {
    const list = allPlatformTxsQuery.data?.items ?? [];
    if (!searchQuery.trim()) return list;

    const q = searchQuery.toLowerCase();
    return list.filter(
      (tx) =>
        tx.plan_name.toLowerCase().includes(q) ||
        (tx.gateway_order_id &&
          tx.gateway_order_id.toLowerCase().includes(q)),
    );
  }, [allPlatformTxsQuery.data?.items, searchQuery]);

  return (
    <main className="w-full max-w-5xl mx-auto space-y-8 pb-24 px-2 sm:px-0">
      <header className="space-y-4">
        <CardHeader className="p-0 space-y-1">
          <CardTitle className="text-2xl font-black tracking-tight text-foreground">
            {isStudent
              ? 'Transaction History'
              : isOrgScoped
                ? 'Transactions & Invoices'
                : 'Platform Ledger'}
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground whitespace-nowrap">
            {isStudent
              ? 'View payment receipts, subscription passes, and transaction details.'
              : isOrgScoped
                ? 'Review student purchases and organization subscription invoices.'
                : 'Audit platform payments, gateway order IDs, and revenue records.'}
          </CardDescription>
        </CardHeader>
        <Separator />
      </header>

      {isStudent ? (
        <div className="space-y-4">
          <TransactionsTable
            transactions={studentTxsQuery.data?.items ?? []}
            isLoading={studentTxsQuery.isLoading}
          />
          <PaginationFooter
            offset={studentOffset}
            limit={PAGE_LIMIT}
            total={studentTxsQuery.data?.total ?? 0}
            hasMore={studentTxsQuery.data?.hasMore ?? false}
            isFetching={studentTxsQuery.isFetching}
            onPageChange={setStudentOffset}
          />
        </div>
      ) : isOrgScoped ? (
        <Tabs
          defaultValue="student_payments"
          className="space-y-6"
          onValueChange={() => setSearchQuery('')}
        >
          <TabsList className="bg-muted/60 p-1 rounded-xl">
            <TabsTrigger
              value="student_payments"
              className="text-xs font-bold rounded-lg"
            >
              Student Payments ({orgStudentsTxsQuery.data?.total ?? 0})
            </TabsTrigger>
            <TabsTrigger
              value="org_billing"
              className="text-xs font-bold rounded-lg"
            >
              {isAdmin ? 'Organization Transactions' : 'My Transactions'} (
              {orgPlatformTxsQuery.data?.total ?? 0})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="student_payments" className="space-y-4">
            <TransactionsTable
              transactions={filteredManagedStudentTransactions}
              isLoading={orgStudentsTxsQuery.isLoading}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              showSearch={true}
            />
            <PaginationFooter
              offset={orgStudentsOffset}
              limit={PAGE_LIMIT}
              total={orgStudentsTxsQuery.data?.total ?? 0}
              hasMore={orgStudentsTxsQuery.data?.hasMore ?? false}
              isFetching={orgStudentsTxsQuery.isFetching}
              onPageChange={setOrgStudentsOffset}
            />
          </TabsContent>

          <TabsContent value="org_billing" className="space-y-4">
            <TransactionsTable
              transactions={orgPlatformTxsQuery.data?.items ?? []}
              isLoading={orgPlatformTxsQuery.isLoading}
            />
            <PaginationFooter
              offset={orgPlatformOffset}
              limit={PAGE_LIMIT}
              total={orgPlatformTxsQuery.data?.total ?? 0}
              hasMore={orgPlatformTxsQuery.data?.hasMore ?? false}
              isFetching={orgPlatformTxsQuery.isFetching}
              onPageChange={setOrgPlatformOffset}
            />
          </TabsContent>
        </Tabs>
      ) : (
        /* Platform Superadmin View (B2B Platform Ledger Only) */
        <div className="space-y-4">
          <TransactionsTable
            transactions={filteredAdminPlatformTransactions}
            isLoading={allPlatformTxsQuery.isLoading}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            showSearch={true}
          />
          <PaginationFooter
            offset={adminPlatformOffset}
            limit={PAGE_LIMIT}
            total={allPlatformTxsQuery.data?.total ?? 0}
            hasMore={allPlatformTxsQuery.data?.hasMore ?? false}
            isFetching={allPlatformTxsQuery.isFetching}
            onPageChange={setAdminPlatformOffset}
          />
        </div>
      )}
    </main>
  );
}