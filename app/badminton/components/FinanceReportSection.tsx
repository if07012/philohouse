'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button, DatePicker, Statistic, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import type {
  ExpenseCategory,
  ExpenseRecord,
  FinanceReport,
  IncomeCategory,
  IncomeLineItem,
} from '../lib/types';
import { formatCurrency, formatDateTime } from '../lib/formatUtils';
import { ResponsiveTable } from './ResponsiveTable';
import { BarList, EmptyState, Facts, SectionCard } from './ui';

const { RangePicker } = DatePicker;

const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  SHUTTLECOCK: 'Pembelian Shuttlecock',
  COURT_RENT: 'Sewa Lapangan',
  TOURNAMENT: 'Turnamen',
  CONSUMPTION: 'Konsumsi',
  EQUIPMENT: 'Peralatan',
  OTHER: 'Lainnya',
};

const INCOME_CATEGORY_LABELS: Record<IncomeCategory, string> = {
  DONATION: 'Donasi',
  SPONSOR: 'Sponsor',
  TOURNAMENT: 'Turnamen',
  MEMBERSHIP: 'Iuran',
  OTHER: 'Lainnya',
};

function expenseCategoryLabel(category: ExpenseCategory | string): string {
  return EXPENSE_CATEGORY_LABELS[category as ExpenseCategory] || category;
}

function incomeCategoryLabel(category: IncomeCategory | string): string {
  return INCOME_CATEGORY_LABELS[category as IncomeCategory] || category;
}

function incomeSourceLabel(source: IncomeLineItem['source']): string {
  return source === 'MEMBER' ? 'Tagihan Member' : 'Manual';
}

function methodLabel(method: string): string {
  const labels: Record<string, string> = {
    CASH: 'Cash',
    TRANSFER: 'Transfer',
    QRIS: 'QRIS',
  };
  return labels[method] || method;
}

interface FinanceReportSectionProps {
  initialReport?: FinanceReport;
  initialError?: string;
  /** Refetch when tab becomes active (e.g. after recording manual income elsewhere) */
  isActive?: boolean;
}

export function FinanceReportSection({
  initialReport,
  initialError,
  isActive = true,
}: FinanceReportSectionProps) {
  const [report, setReport] = useState<FinanceReport | undefined>(initialReport);
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null);

  const fetchReport = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (dateRange) {
        params.set('from', dateRange[0].format('YYYY-MM-DD'));
        params.set('to', dateRange[1].format('YYYY-MM-DD'));
      }

      const query = params.toString();
      const res = await fetch(`/api/badminton/finance${query ? `?${query}` : ''}`, {
        cache: 'no-store',
      });
      const data = await res.json();
      if (data.success && data.report) {
        setReport(data.report);
      } else {
        message.error(data.error || 'Gagal memuat laporan keuangan');
      }
    } catch {
      message.error('Gagal memuat laporan keuangan');
    } finally {
      setLoading(false);
    }
  }, [dateRange]);

  const fetchReportRef = useRef(fetchReport);
  fetchReportRef.current = fetchReport;

  useEffect(() => {
    if (initialError) message.error(initialError);
  }, [initialError]);

  useEffect(() => {
    if (isActive) {
      fetchReportRef.current();
    }
  }, [isActive]);

  const expenseBars = useMemo(
    () =>
      (report?.expenseSummary.byCategory ?? [])
        .slice()
        .sort((a, b) => b.total - a.total)
        .map((row) => ({
          label: expenseCategoryLabel(row.category),
          value: row.total,
          display: formatCurrency(row.total),
        })),
    [report]
  );

  const incomeBars = useMemo(
    () =>
      (report?.incomeSummary.byCategory ?? [])
        .slice()
        .sort((a, b) => b.total - a.total)
        .map((row) => ({
          label: incomeCategoryLabel(row.category),
          value: row.total,
          display: formatCurrency(row.total),
        })),
    [report]
  );

  const incomeColumns: ColumnsType<IncomeLineItem> = [
    {
      title: 'Tanggal',
      dataIndex: 'date',
      key: 'date',
      render: (v: string) => <span className="bd-money">{formatDateTime(v)}</span>,
      sorter: (a, b) => a.date.localeCompare(b.date),
      defaultSortOrder: 'descend',
    },
    {
      title: 'Sumber',
      dataIndex: 'source',
      key: 'source',
      render: incomeSourceLabel,
      responsive: ['md'],
    },
    {
      title: 'Keterangan',
      key: 'label',
      render: (_, record) =>
        record.source === 'MANUAL' && record.category
          ? `${record.label} (${incomeCategoryLabel(record.category)})`
          : record.label,
      ellipsis: true,
    },
    {
      title: 'Nominal',
      dataIndex: 'amount',
      align: 'right',
      render: (v: number) => <span className="bd-money">{formatCurrency(v)}</span>,
      sorter: (a, b) => a.amount - b.amount,
    },
    {
      title: 'Metode',
      dataIndex: 'paymentMethod',
      key: 'paymentMethod',
      render: (v) => (v ? methodLabel(v) : '-'),
      responsive: ['md'],
    },
  ];

  const expenseColumns: ColumnsType<ExpenseRecord> = [
    {
      title: 'Tanggal',
      dataIndex: 'transactionDate',
      key: 'transactionDate',
      render: (v: string) => <span className="bd-money">{formatDateTime(v)}</span>,
      sorter: (a, b) => a.transactionDate.localeCompare(b.transactionDate),
      defaultSortOrder: 'descend',
    },
    {
      title: 'Kategori',
      dataIndex: 'category',
      render: expenseCategoryLabel,
    },
    {
      title: 'Nominal',
      dataIndex: 'amount',
      align: 'right',
      render: (v: number) => <span className="bd-money">{formatCurrency(v)}</span>,
      sorter: (a, b) => a.amount - b.amount,
    },
    {
      title: 'Keterangan',
      dataIndex: 'description',
      ellipsis: true,
      responsive: ['md'],
    },
  ];

  if (!report) {
    return (
      <SectionCard
        title="Laporan Keuangan"
        description="Data laporan belum tersedia."
        actions={
          <Button onClick={fetchReport} loading={loading}>
            Muat ulang
          </Button>
        }
      >
        <EmptyState>Belum ada data laporan untuk ditampilkan.</EmptyState>
      </SectionCard>
    );
  }

  const { kpis, cashReport } = report;

  return (
    <div className="flex flex-col gap-4 lg:gap-6">
      <SectionCard
        title="Periode Laporan"
        description={
          dateRange
            ? `Periode ${dateRange[0].format('DD MMM YYYY')} – ${dateRange[1].format('DD MMM YYYY')}`
            : 'Semua periode — saldo awal dihitung dari 0 jika tidak ada filter tanggal'
        }
      >
        <div className="bd-toolbar">
          <RangePicker
            value={dateRange}
            onChange={(dates) => setDateRange(dates as [dayjs.Dayjs, dayjs.Dayjs] | null)}
            format="DD MMM YYYY"
            placeholder={['Dari', 'Sampai']}
          />
          <Button type="primary" onClick={fetchReport} loading={loading}>
            Terapkan Filter
          </Button>
          <Button onClick={fetchReport} loading={loading}>
            Refresh
          </Button>
        </div>
      </SectionCard>

      <div className="bd-kpi-grid">
        <div className="bd-kpi" data-hero="true">
          <Statistic
            title="Saldo Kas"
            value={kpis.cashBalance}
            formatter={(v) => formatCurrency(Number(v))}
            styles={{
              content: {
                color: kpis.cashBalance >= 0 ? 'var(--bd-success)' : 'var(--bd-danger)',
              },
            }}
          />
          <span className="bd-kpi-note">Saldo akhir periode</span>
        </div>
        <div className="bd-kpi">
          <Statistic
            title="Tagihan Belum Dibayar"
            value={kpis.totalOutstanding}
            formatter={(v) => formatCurrency(Number(v))}
          />
          <span className="bd-kpi-note">Piutang member</span>
        </div>
        <div className="bd-kpi">
          <Statistic
            title="Pemasukan Bulan Ini"
            value={kpis.revenueThisMonth}
            formatter={(v) => formatCurrency(Number(v))}
            styles={{ content: { color: 'var(--bd-success)' } }}
          />
          <span className="bd-kpi-note">Pembayaran + manual</span>
        </div>
        <div className="bd-kpi">
          <Statistic
            title="Pengeluaran Bulan Ini"
            value={kpis.expensesThisMonth}
            formatter={(v) => formatCurrency(Number(v))}
            styles={{ content: { color: 'var(--bd-danger)' } }}
          />
          <span className="bd-kpi-note">Semua kategori</span>
        </div>
        <div className="bd-kpi">
          <Statistic title="Total Permainan" value={kpis.totalGames} />
          <span className="bd-kpi-note">Sepanjang periode</span>
        </div>
        <div className="bd-kpi">
          <Statistic title="Member Aktif" value={kpis.activeMembers} />
          <span className="bd-kpi-note">Bisa ikut permainan</span>
        </div>
      </div>

      <div className="bd-split-grid">
        <SectionCard title="Laporan Kas" description="Alur saldo periode terpilih">
          <div className="bd-total-block">
            <div className="bd-total-row">
              <span>Saldo awal</span>
              <span className="bd-money">{formatCurrency(cashReport.openingBalance)}</span>
            </div>
            <div className="bd-total-row">
              <span>Pembayaran masuk</span>
              <span className="bd-money" style={{ color: 'var(--bd-success)' }}>
                +{formatCurrency(cashReport.totalIncome)}
              </span>
            </div>
            <div className="bd-total-row">
              <span>Pengeluaran</span>
              <span className="bd-money" style={{ color: 'var(--bd-danger)' }}>
                -{formatCurrency(cashReport.totalExpenses)}
              </span>
            </div>
            <div className="bd-total-row" data-emphasis="true">
              <span>Saldo akhir</span>
              <span
                className="bd-money"
                style={{
                  color:
                    cashReport.closingBalance >= 0 ? 'var(--bd-success)' : 'var(--bd-danger)',
                }}
              >
                {formatCurrency(cashReport.closingBalance)}
              </span>
            </div>
          </div>

          <div className="mt-5">
            <div className="bd-section-title mb-1">Kas per Sumber</div>
            <Facts
              items={[
                {
                  label: 'Pembayaran tagihan',
                  value: formatCurrency(report.revenueSummary.totalRevenue),
                },
                {
                  label: 'Pendapatan manual',
                  value: formatCurrency(report.incomeSummary.totalIncome),
                },
                {
                  label: 'Pengeluaran',
                  value: formatCurrency(report.expenseSummary.totalExpenses),
                },
              ]}
            />
          </div>
        </SectionCard>

        <SectionCard title="Pengeluaran per Kategori" description="Komposisi biaya operasional">
          {expenseBars.length === 0 ? (
            <EmptyState>Belum ada pengeluaran.</EmptyState>
          ) : (
            <BarList items={expenseBars} tone="brand" />
          )}
          <div className="mt-5">
            <div className="bd-section-title mb-2">Pemasukan Manual per Kategori</div>
            {incomeBars.length === 0 ? (
              <EmptyState>Belum ada pendapatan manual.</EmptyState>
            ) : (
              <BarList items={incomeBars} tone="accent" />
            )}
          </div>
        </SectionCard>
      </div>

      <SectionCard
        title="Rincian Transaksi"
        description={`${report.incomeLines?.length ?? 0} pemasukan · ${report.expenses.length} pengeluaran`}
      >
        <div className="bd-split-grid">
          <div>
            <div className="flex items-baseline justify-between gap-3 mb-2">
              <span className="bd-section-title">Pemasukan</span>
              <span className="bd-money" style={{ color: 'var(--bd-success)' }}>
                {formatCurrency(cashReport.totalIncome)}
              </span>
            </div>
            <ResponsiveTable
              rowKey={(record) => `${record.source}-${record.id}`}
              size="small"
              loading={loading}
              dataSource={report.incomeLines ?? []}
              columns={incomeColumns}
              pagination={{ pageSize: 10, showSizeChanger: false }}
              mobileTitleColumnKey="date"
            />
          </div>
          <div>
            <div className="flex items-baseline justify-between gap-3 mb-2">
              <span className="bd-section-title">Pengeluaran</span>
              <span className="bd-money" style={{ color: 'var(--bd-danger)' }}>
                {formatCurrency(cashReport.totalExpenses)}
              </span>
            </div>
            <ResponsiveTable
              rowKey="id"
              size="small"
              loading={loading}
              dataSource={report.expenses}
              columns={expenseColumns}
              pagination={{ pageSize: 10, showSizeChanger: false }}
              mobileTitleColumnKey="transactionDate"
            />
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
