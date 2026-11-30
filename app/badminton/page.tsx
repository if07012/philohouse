import { BadmintonTabs } from '@/app/badminton/components/BadmintonTabs';
import { BadmintonNav } from '@/app/badminton/components/BadmintonNav';
import { AdminLogin } from '@/app/badminton/components/AdminLogin';
import { PageHeader } from '@/app/badminton/components/ui';
import { isBadmintonAdmin } from '@/app/badminton/lib/adminSession';
import {
  getConfiguration,
  getDefaultConfiguration,
  listMembersWithSummary,
} from '@/app/badminton/lib/sheetHelpers';
import { listGamesWithDetails } from '@/app/badminton/lib/gameHelpers';
import { listBillsGroupedByMember, listBillsWithDetails } from '@/app/badminton/lib/billHelpers';
import { getFinanceReport } from '@/app/badminton/lib/financeHelpers';
import { getExpenseSummary, listExpenses } from '@/app/badminton/lib/expenseHelpers';
import { getIncomeSummary, listManualIncome } from '@/app/badminton/lib/incomeHelpers';
import type {
  GameWithDetails,
  MemberBillWithDetails,
  MemberWithSummary,
  FinanceReport,
  ExpenseRecord,
  ExpenseSummary,
  IncomeRecord,
  IncomeSummary,
  SystemConfiguration,
} from '@/app/badminton/lib/types';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Badminton Club Finance',
  description: 'Manajemen keuangan komunitas badminton',
};

export default async function BadmintonPage() {
  // Static gate: no session cookie → login screen, and no sheet data is fetched.
  if (!(await isBadmintonAdmin())) {
    return (
      <div className="badminton-root">
        <AdminLogin />
      </div>
    );
  }

  const [membersResult, configResult, gamesResult, billsResult, financeResult, expensesResult, incomeResult] =
    await Promise.all([
    fetchMembers(),
    fetchConfig(),
    fetchGames(),
    fetchBills(),
    fetchFinanceReport(),
    fetchExpenses(),
    fetchIncome(),
  ]);

  return (
    <div className="badminton-root">
      <div className="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-6">
        <BadmintonNav active="main" />
        {/* Mobile shows the section's own header + sticky nav bar instead. */}
        <div className="hidden lg:block">
          <PageHeader
            title="Badminton Club Finance"
            description="Kelola member, permainan, tagihan, dan kas komunitas dalam satu tempat."
          />
        </div>

        <BadmintonTabs
          members={membersResult.members}
          membersError={membersResult.error}
          config={configResult.config}
          configError={configResult.error}
          games={gamesResult.games}
          gamesError={gamesResult.error}
          bills={billsResult.bills}
          groupedBills={billsResult.grouped}
          billsError={billsResult.error}
          financeReport={financeResult.report}
          financeError={financeResult.error}
          expenses={expensesResult.expenses}
          expenseSummary={expensesResult.summary}
          expensesError={expensesResult.error}
          manualIncome={incomeResult.income}
          incomeSummary={incomeResult.summary}
          incomeError={incomeResult.error}
        />
      </div>
    </div>
  );
}
// Server components call the libs directly. Fetching our own /api over HTTP
// needs an absolute base URL that only exists on some hosts, and that is how
// the page rendered empty in production.
async function fetchMembers(): Promise<{
  members: MemberWithSummary[];
  error?: string;
}> {
  try {
    return { members: await listMembersWithSummary() };
  } catch (error) {
    console.error('Error fetching members:', error);
    return { members: [], error: 'Gagal memuat daftar member' };
  }
}

async function fetchConfig(): Promise<{
  config: SystemConfiguration;
  error?: string;
}> {
  try {
    return { config: await getConfiguration() };
  } catch (error) {
    console.error('Error fetching config:', error);
    return { config: getDefaultConfiguration(), error: 'Gagal memuat konfigurasi' };
  }
}

async function fetchGames(): Promise<{
  games: GameWithDetails[];
  error?: string;
}> {
  try {
    return { games: await listGamesWithDetails() };
  } catch (error) {
    console.error('Error fetching games:', error);
    return { games: [], error: 'Gagal memuat daftar permainan' };
  }
}

async function fetchBills(): Promise<{
  bills: MemberBillWithDetails[];
  grouped: {
    memberId: string;
    memberName: string;
    bills: MemberBillWithDetails[];
    totalOutstanding: number;
  }[];
  error?: string;
}> {
  try {
    const [bills, grouped] = await Promise.all([
      listBillsWithDetails(),
      listBillsGroupedByMember(),
    ]);
    return { bills, grouped };
  } catch (error) {
    console.error('Error fetching bills:', error);
    return { bills: [], grouped: [], error: 'Gagal memuat tagihan' };
  }
}

async function fetchFinanceReport(): Promise<{
  report?: FinanceReport;
  error?: string;
}> {
  try {
    return { report: await getFinanceReport() };
  } catch (error) {
    console.error('Error fetching finance report:', error);
    return { error: 'Gagal memuat laporan keuangan' };
  }
}

async function fetchExpenses(): Promise<{
  expenses: ExpenseRecord[];
  summary?: ExpenseSummary;
  error?: string;
}> {
  try {
    const [expenses, summary] = await Promise.all([
      listExpenses(),
      getExpenseSummary(),
    ]);
    return { expenses, summary };
  } catch (error) {
    console.error('Error fetching expenses:', error);
    return { expenses: [], error: 'Gagal memuat pengeluaran' };
  }
}

async function fetchIncome(): Promise<{
  income: IncomeRecord[];
  summary?: IncomeSummary;
  error?: string;
}> {
  try {
    const [income, summary] = await Promise.all([
      listManualIncome(),
      getIncomeSummary(),
    ]);
    return { income, summary };
  } catch (error) {
    console.error('Error fetching income:', error);
    return { income: [], error: 'Gagal memuat pendapatan' };
  }
}
