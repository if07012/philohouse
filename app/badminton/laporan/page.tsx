import { BadmintonNav } from '@/app/badminton/components/BadmintonNav';
import { FinanceReportSection } from '@/app/badminton/components/FinanceReportSection';
import { PageHeader } from '@/app/badminton/components/ui';
import type { FinanceReport } from '@/app/badminton/lib/types';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Laporan Keuangan - Badminton Club',
  description: 'Rekap pendapatan, pengeluaran, dan saldo kas komunitas badminton',
};

export default async function BadmintonLaporanPage() {
  const result = await fetchFinanceReport();

  return (
    <div className="badminton-root">
      <div className="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-6">
        <BadmintonNav active="laporan" />
        <PageHeader
          title="Laporan Keuangan"
          description="Rekap pendapatan, pengeluaran, dan saldo kas komunitas."
        />

        <FinanceReportSection
          initialReport={result.report}
          initialError={result.error}
        />
      </div>
    </div>
  );
}

async function fetchFinanceReport(): Promise<{
  report?: FinanceReport;
  error?: string;
}> {
  try {
    const baseUrl = (process.env.APP_BASE_URL || 'http://localhost:3000').replace(/\/+$/, '');
    const response = await fetch(`${baseUrl}/api/badminton/finance`, {
      cache: 'no-store',
    });
    const data = await response.json();
    if (data.success) {
      return { report: data.report };
    }
    return { error: data.error || 'Gagal memuat laporan keuangan' };
  } catch (error) {
    console.error('Error fetching finance report:', error);
    return { error: 'Gagal memuat laporan keuangan' };
  }
}
