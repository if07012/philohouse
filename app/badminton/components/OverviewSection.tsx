'use client';

import {
  DollarOutlined,
  FileTextOutlined,
  RiseOutlined,
  TeamOutlined,
  TrophyOutlined,
  FallOutlined,
  WalletOutlined,
  PlusOutlined,
} from '@ant-design/icons';

import { Button, Statistic } from 'antd';
import type { FinanceReport } from '../lib/types';
import { formatCurrency, formatDate } from '../lib/formatUtils';
import { BarList, FadeIn, SectionCard, StatusBadge } from './ui';

interface OverviewSectionProps {
  report?: FinanceReport;
  onNavigate: (key: string) => void;
  activeMembers: number;
}

const RECENT_LIMIT = 6;

export function OverviewSection({ report, onNavigate, activeMembers }: OverviewSectionProps) {
  if (!report) {
    return (
      <SectionCard title="Ringkasan">
        <p className="bd-section-sub">
          Ringkasan keuangan belum tersedia. Buka tab Laporan Keuangan untuk memuat data.
        </p>
      </SectionCard>
    );
  }

  const { kpis, cashReport } = report;
  const outgoing = (report.incomeLines ?? [])
    .filter((line) => line.source === 'MEMBER')
    .map((line) => ({
      id: `in-${line.id}`,
      kind: 'income' as const,
      title: line.label,
      meta: line.source === 'MEMBER' ? 'Pembayaran tagihan' : 'Pendapatan manual',
      date: line.date,
      amount: line.amount,
    }));
  const manual = (report.incomeLines ?? [])
    .filter((line) => line.source === 'MANUAL')
    .map((line) => ({
      id: `manual-${line.id}`,
      kind: 'income' as const,
      title: line.label,
      meta: 'Pendapatan manual',
      date: line.date,
      amount: line.amount,
    }));
  const spending = report.expenses.map((expense) => ({
    id: `out-${expense.id}`,
    kind: 'expense' as const,
    title: expense.description,
    meta: 'Pengeluaran',
    date: expense.transactionDate,
    amount: -expense.amount,
  }));

  const activity = [...outgoing, ...manual, ...spending]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, RECENT_LIMIT);

  const outstandingMembers = report.revenueSummary.byMember
    .filter((member) => member.total > 0)
    .slice(0, 5)
    .map((member) => ({
      label: member.memberName,
      value: member.total,
      display: formatCurrency(member.total),
    }));

  return (
    <div className="flex flex-col gap-4 lg:gap-6">
      <FadeIn>
        <div className="bd-kpi-grid">
          <div className="bd-kpi" data-hero="true">
            <Statistic
              title="Saldo Kas"
              value={kpis.cashBalance}
              formatter={(v) => formatCurrency(Number(v))}
              styles={{
                content: { color: kpis.cashBalance >= 0 ? 'var(--bd-success)' : 'var(--bd-danger)' },
              }}
            />
            <span className="bd-kpi-note">Saldo akhir semua periode</span>
          </div>
          <div className="bd-kpi">
            <Statistic
              title="Belum Dibayar"
              value={kpis.totalOutstanding}
              formatter={(v) => formatCurrency(Number(v))}
            />
            <span className="bd-kpi-note">Tagihan member berjalan</span>
          </div>
          <div className="bd-kpi">
            <Statistic
              title="Pemasukan Bulan Ini"
              value={kpis.revenueThisMonth}
              formatter={(v) => formatCurrency(Number(v))}
              styles={{ content: { color: 'var(--bd-success)' } }}
            />
            <span className="bd-kpi-note">Pembayaran + pendapatan manual</span>
          </div>
          <div className="bd-kpi">
            <Statistic
              title="Pengeluaran Bulan Ini"
              value={kpis.expensesThisMonth}
              formatter={(v) => formatCurrency(Number(v))}
              styles={{ content: { color: 'var(--bd-danger)' } }}
            />
            <span className="bd-kpi-note">Shuttlecock, lapangan, dll</span>
          </div>
          <div className="bd-kpi">
            <Statistic title="Total Permainan" value={kpis.totalGames} prefix={<TrophyOutlined />} />
            <span className="bd-kpi-note">Sepanjang periode</span>
          </div>
          <div className="bd-kpi">
            <Statistic title="Member Aktif" value={activeMembers || kpis.activeMembers} prefix={<TeamOutlined />} />
            <span className="bd-kpi-note">Bisa ikut permainan</span>
          </div>
        </div>
      </FadeIn>

      <FadeIn delay={0.04}>
        <div className="bd-split-grid">
          <SectionCard
            title="Arus Kas"
            description="Ringkasan saldo berdasarkan transaksi tercatat"
          >
            <div className="bd-total-block">
              <div className="bd-total-row">
                <span>Saldo awal</span>
                <span className="bd-money">{formatCurrency(cashReport.openingBalance)}</span>
              </div>
              <div className="bd-total-row">
                <span>
                  <RiseOutlined style={{ color: 'var(--bd-success)', marginRight: 6 }} />
                  Pembayaran masuk
                </span>
                <span className="bd-money">+{formatCurrency(cashReport.totalIncome)}</span>
              </div>
              <div className="bd-total-row">
                <span>
                  <FallOutlined style={{ color: 'var(--bd-danger)', marginRight: 6 }} />
                  Pengeluaran
                </span>
                <span className="bd-money">-{formatCurrency(cashReport.totalExpenses)}</span>
              </div>
              <div className="bd-total-row" data-emphasis="true">
                <span>Saldo akhir</span>
                <span className="bd-money">{formatCurrency(cashReport.closingBalance)}</span>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button type="primary" icon={<PlusOutlined />} onClick={() => onNavigate('income')}>
                Catat Pendapatan
              </Button>
              <Button icon={<WalletOutlined />} onClick={() => onNavigate('expenses')}>
                Catat Pengeluaran
              </Button>
              <Button icon={<FileTextOutlined />} onClick={() => onNavigate('bills')}>
                Lihat Tagihan
              </Button>
            </div>
          </SectionCard>

          <SectionCard
            title="Pembayaran per Member"
            description="Akumulasi pembayaran yang benar-benar diterima"
          >
            {outstandingMembers.length === 0 ? (
              <p className="bd-section-sub">Belum ada pembayaran tercatat.</p>
            ) : (
              <BarList items={outstandingMembers} tone="accent" />
            )}
            <p className="bd-section-sub mt-4">
              Total {report.revenueSummary.totalPayments} pembayaran ·{' '}
              {formatCurrency(report.revenueSummary.totalRevenue)}
            </p>
          </SectionCard>
        </div>
      </FadeIn>

      <FadeIn delay={0.08}>
        <div className="bd-split-grid">
          <SectionCard
            title="Aktivitas Terbaru"
            description="Transaksi terakhir lintas pemasukan dan pengeluaran"
            actions={
              <Button size="small" onClick={() => onNavigate('finance')}>
                Laporan lengkap
              </Button>
            }
          >
            {activity.length === 0 ? (
              <p className="bd-section-sub">Belum ada aktivitas.</p>
            ) : (
              <ul className="bd-activity">
                {activity.map((item) => (
                  <li className="bd-activity-item" key={item.id}>
                    <span
                      className="bd-activity-icon"
                      data-tone={item.kind === 'income' ? 'success' : 'danger'}
                    >
                      {item.kind === 'income' ? <DollarOutlined /> : <WalletOutlined />}
                    </span>
                    <div className="bd-activity-body">
                      <div className="bd-activity-title">{item.title}</div>
                      <div className="bd-activity-meta">
                        {item.meta} · {formatDate(item.date)}
                      </div>
                    </div>
                    <span
                      className="bd-activity-amount"
                      style={{ color: item.amount >= 0 ? 'var(--bd-success)' : 'var(--bd-danger)' }}
                    >
                      {item.amount >= 0 ? '+' : '-'}
                      {formatCurrency(Math.abs(item.amount))}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>

          <SectionCard
            title="Status Tagihan"
            description="Distribusi tagihan member saat ini"
            actions={
              <Button size="small" onClick={() => onNavigate('bills')}>
                Lihat semua
              </Button>
            }
          >
            <div className="flex flex-wrap gap-2 mb-4">
              <StatusBadge status="UNPAID" />
              <StatusBadge status="PARTIAL" />
              <StatusBadge status="PAID" />
            </div>
            <dl className="bd-facts">
              <div className="bd-fact">
                <dt>Total tagihan belum dibayar</dt>
                <dd className="bd-money">{formatCurrency(kpis.totalOutstanding)}</dd>
              </div>
              <div className="bd-fact">
                <dt>Total pembayaran diterima</dt>
                <dd className="bd-money">{formatCurrency(report.revenueSummary.totalRevenue)}</dd>
              </div>
              <div className="bd-fact">
                <dt>Pendapatan manual</dt>
                <dd className="bd-money">{formatCurrency(report.incomeSummary.totalIncome)}</dd>
              </div>
              <div className="bd-fact">
                <dt>Pengeluaran tercatat</dt>
                <dd className="bd-money">{formatCurrency(report.expenseSummary.totalExpenses)}</dd>
              </div>
            </dl>
          </SectionCard>
        </div>
      </FadeIn>
    </div>
  );
}
