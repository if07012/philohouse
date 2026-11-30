'use client';

import { useState } from 'react';
import {
  DashboardOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  PayCircleOutlined,
  SettingOutlined,
  ShoppingOutlined,
  TeamOutlined,
  TrophyOutlined,
  FundOutlined,
  WalletOutlined,
} from '@ant-design/icons';
import { OverviewSection } from './OverviewSection';
import { MembersSection } from './MembersSection';
import { ConfigSection } from './ConfigSection';
import { GamesSection } from './GamesSection';
import { BillsSection } from './BillsSection';
import { FinanceReportSection } from './FinanceReportSection';
import { ExpensesSection } from './ExpensesSection';
import { IncomeSection } from './IncomeSection';
import { MobileNav } from './MobileNav';
import type {
  GameWithDetails,
  MemberBillWithDetails,
  MemberWithSummary,
  ExpenseRecord,
  ExpenseSummary,
  IncomeRecord,
  IncomeSummary,
  FinanceReport,
  SystemConfiguration,
} from '../lib/types';

interface GroupedMemberBills {
  memberId: string;
  memberName: string;
  bills: MemberBillWithDetails[];
  totalOutstanding: number;
}

interface BadmintonTabsProps {
  members: MemberWithSummary[];
  membersError?: string;
  config: SystemConfiguration;
  configError?: string;
  games: GameWithDetails[];
  gamesError?: string;
  bills: MemberBillWithDetails[];
  groupedBills: GroupedMemberBills[];
  billsError?: string;
  financeReport?: FinanceReport;
  financeError?: string;
  expenses: ExpenseRecord[];
  expenseSummary?: ExpenseSummary;
  expensesError?: string;
  manualIncome: IncomeRecord[];
  incomeSummary?: IncomeSummary;
  incomeError?: string;
}

export function BadmintonTabs({
  members,
  membersError,
  config,
  configError,
  games,
  gamesError,
  bills,
  groupedBills,
  billsError,
  financeReport,
  financeError,
  expenses,
  expenseSummary,
  expensesError,
  manualIncome,
  incomeSummary,
  incomeError,
}: BadmintonTabsProps) {
  const [active, setActive] = useState('overview');
  // Mount a section on first visit, then keep it mounted so its state survives switching.
  const [visited, setVisited] = useState<string[]>(['overview']);
  const [collapsed, setCollapsed] = useState(false);
  const activeMembers = members.filter((m) => m.isActive);

  function go(key: string) {
    setActive(key);
    setVisited((prev) => (prev.includes(key) ? prev : [...prev, key]));
    // Start the new section from the top instead of inheriting the old scroll position.
    document.querySelector('.bd-shell')?.scrollIntoView({ block: 'start' });
  }

  const sections = [
    {
      key: 'overview',
      label: 'Ringkasan',
      icon: <DashboardOutlined />,
      node: (
        <OverviewSection
          report={financeReport}
          activeMembers={activeMembers.length}
          onNavigate={go}
        />
      ),
    },
    {
      key: 'members',
      label: 'Master Member',
      icon: <TeamOutlined />,
      node: <MembersSection initialMembers={members} initialError={membersError} />,
    },
    {
      key: 'games',
      label: 'Permainan',
      icon: <TrophyOutlined />,
      node: (
        <GamesSection
          initialGames={games}
          activeMembers={activeMembers}
          config={config}
          initialError={gamesError}
          onBillsGenerated={() => go('bills')}
        />
      ),
    },
    {
      key: 'bills',
      label: 'Tagihan',
      icon: <PayCircleOutlined />,
      node: (
        <BillsSection
          initialBills={bills}
          initialGrouped={groupedBills}
          initialError={billsError}
        />
      ),
    },
    {
      key: 'finance',
      label: 'Laporan Keuangan',
      icon: <FundOutlined />,
      node: (
        <FinanceReportSection
          initialReport={financeReport}
          initialError={financeError}
          isActive={active === 'finance'}
        />
      ),
    },
    {
      key: 'income',
      label: 'Catat Pendapatan',
      icon: <ShoppingOutlined />,
      node: (
        <IncomeSection
          initialIncome={manualIncome}
          initialSummary={incomeSummary}
          initialError={incomeError}
        />
      ),
    },
    {
      key: 'expenses',
      label: 'Catat Pengeluaran',
      icon: <WalletOutlined />,
      node: (
        <ExpensesSection
          initialExpenses={expenses}
          initialSummary={expenseSummary}
          initialError={expensesError}
        />
      ),
    },
    {
      key: 'config',
      label: 'Konfigurasi',
      icon: <SettingOutlined />,
      node: <ConfigSection initialConfig={config} initialError={configError} />,
    },
  ];

  return (
    <div className="bd-shell" data-collapsed={collapsed}>
      <div className="bd-mobile-bar">
        <MobileNav
          items={sections.map(({ key, label, icon }) => ({ key, label, icon }))}
          active={active}
          onSelect={go}
        />
        <span className="bd-mobile-bar-title">
          {sections.find((section) => section.key === active)?.label}
        </span>
      </div>

      <nav className="bd-rail" aria-label="Bagian badminton">
        {sections.map((section) => (
          <button
            key={section.key}
            type="button"
            className="bd-rail-btn"
            title={collapsed ? section.label : undefined}
            aria-current={active === section.key ? 'page' : undefined}
            onClick={() => go(section.key)}
          >
            <span className="bd-rail-icon" aria-hidden="true">
              {section.icon}
            </span>
            <span className="bd-rail-label">{section.label}</span>
          </button>
        ))}
        <button
          type="button"
          className="bd-rail-toggle"
          aria-label={collapsed ? 'Perluas menu' : 'Ciutkan menu'}
          aria-expanded={!collapsed}
          onClick={() => setCollapsed((v) => !v)}
        >
          {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          <span>Ciutkan</span>
        </button>
      </nav>

      <div className="bd-panel">
        {sections
          .filter((section) => visited.includes(section.key))
          .map((section) => (
            <div key={section.key} hidden={active !== section.key}>
              {section.node}
            </div>
          ))}
      </div>
    </div>
  );
}
