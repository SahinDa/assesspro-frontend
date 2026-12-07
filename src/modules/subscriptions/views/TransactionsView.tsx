import { useState, useMemo } from 'react';
import { CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

import TransactionsTable from '../components/TransactionsTable';
import { UserRole, type UserRoleType } from '../utils/subscriptionValidation';
import {
  useAllPlatformTransactionsQuery,
  useOrgPlatformTransactionsQuery,
  useOrgStudentsTransactionsQuery,
  useOneStudentTransactionsQuery,
} from '../api/useTransactionsQuery';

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

  const isStudent = userRole === UserRole.STUDENT;
  const isOrg = userRole === UserRole.ORGANIZATION;
  const isAdmin = userRole === UserRole.ADMIN;

  // 1. Student: fetch only this student's transactions under the active org
  const studentTxsQuery = useOneStudentTransactionsQuery(
    currentUserId,
    currentOrgId,
    { enabled: isStudent },
  );

  // 2. Organization: fetch all student transactions + org's own platform invoices
  const orgStudentsTxsQuery = useOrgStudentsTransactionsQuery(currentOrgId, {
    enabled: isOrg,
  });
  const orgPlatformTxsQuery = useOrgPlatformTransactionsQuery(currentOrgId, {
    enabled: isOrg,
  });

  // 3. Admin: fetch all platform-wide B2B transactions
  const allPlatformTxsQuery = useAllPlatformTransactionsQuery({
    enabled: isAdmin,
  });

  // Search filter for Organization's Student Payments tab
  const filteredManagedStudentTransactions = useMemo(() => {
    const list = orgStudentsTxsQuery.data ?? [];
    if (!searchQuery.trim()) return list;

    const q = searchQuery.toLowerCase();
    return list.filter(
      (tx) =>
        tx.plan_name.toLowerCase().includes(q) ||
        (tx.gateway_order_id &&
          tx.gateway_order_id.toLowerCase().includes(q)),
    );
  }, [orgStudentsTxsQuery.data, searchQuery]);

  // Search filter for Admin's Platform Ledger
  const filteredAdminPlatformTransactions = useMemo(() => {
    const list = allPlatformTxsQuery.data ?? [];
    if (!searchQuery.trim()) return list;

    const q = searchQuery.toLowerCase();
    return list.filter(
      (tx) =>
        tx.plan_name.toLowerCase().includes(q) ||
        (tx.gateway_order_id &&
          tx.gateway_order_id.toLowerCase().includes(q)),
    );
  }, [allPlatformTxsQuery.data, searchQuery]);

  return (
    <main className="w-full max-w-5xl mx-auto space-y-8 pb-24 px-2 sm:px-0">
      <header className="space-y-4">
        <CardHeader className="p-0 space-y-1">
          <CardTitle className="text-2xl font-black tracking-tight text-foreground">
            {isStudent
              ? 'Transaction History'
              : isOrg
                ? 'Transactions & Invoices'
                : 'Platform Ledger'}
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground whitespace-nowrap">
            {isStudent
              ? 'View payment receipts, subscription passes, and transaction details.'
              : isOrg
                ? 'Review student purchases and your organization subscription invoices.'
                : 'Audit platform payments, gateway order IDs, and revenue records.'}
          </CardDescription>
        </CardHeader>
        <Separator />
      </header>

      {isStudent ? (
        <TransactionsTable
          transactions={studentTxsQuery.data ?? []}
          isLoading={studentTxsQuery.isLoading}
        />
      ) : isOrg ? (
        <Tabs defaultValue="student_payments" className="space-y-6">
          <TabsList className="bg-muted/60 p-1 rounded-xl">
            <TabsTrigger
              value="student_payments"
              className="text-xs font-bold rounded-lg"
            >
              Student Payments ({filteredManagedStudentTransactions.length})
            </TabsTrigger>
            <TabsTrigger
              value="org_billing"
              className="text-xs font-bold rounded-lg"
            >
              My Transactions ({(orgPlatformTxsQuery.data ?? []).length})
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
          </TabsContent>

          <TabsContent value="org_billing" className="space-y-4">
            <TransactionsTable
              transactions={orgPlatformTxsQuery.data ?? []}
              isLoading={orgPlatformTxsQuery.isLoading}
            />
          </TabsContent>
        </Tabs>
      ) : (
        /* Platform Superadmin View (B2B Platform Ledger Only) */
        <TransactionsTable
          transactions={filteredAdminPlatformTransactions}
          isLoading={allPlatformTxsQuery.isLoading}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          showSearch={true}
        />
      )}
    </main>
  );
}