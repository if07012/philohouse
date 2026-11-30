'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Button,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Select,
  Table,
  Typography,
  message,
} from 'antd';
import { PlusOutlined, SearchOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import type { ExpenseCategory, ExpenseRecord, ExpenseSummary } from '../lib/types';
import { formatCurrency, formatDateTime } from '../lib/formatUtils';
import { ResponsiveTable } from './ResponsiveTable';
import { BarList, EmptyState, PageHeader, SectionCard } from './ui';

const { Text } = Typography;
const { RangePicker } = DatePicker;

const EXPENSE_CATEGORIES: { value: ExpenseCategory; label: string }[] = [
  { value: 'SHUTTLECOCK', label: 'Pembelian Shuttlecock' },
  { value: 'COURT_RENT', label: 'Sewa Lapangan' },
  { value: 'TOURNAMENT', label: 'Turnamen' },
  { value: 'CONSUMPTION', label: 'Konsumsi' },
  { value: 'EQUIPMENT', label: 'Peralatan' },
  { value: 'OTHER', label: 'Lainnya' },
];

function categoryLabel(category: ExpenseCategory | string): string {
  const found = EXPENSE_CATEGORIES.find((c) => c.value === category);
  return found?.label || category;
}

interface ExpensesSectionProps {
  initialExpenses: ExpenseRecord[];
  initialSummary?: ExpenseSummary;
  initialError?: string;
}

interface ExpenseFormValues {
  transactionDate: dayjs.Dayjs;
  category: ExpenseCategory;
  description: string;
  amount: number;
}

export function ExpensesSection({
  initialExpenses,
  initialSummary,
  initialError,
}: ExpensesSectionProps) {
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(initialExpenses);
  const [summary, setSummary] = useState<ExpenseSummary | undefined>(initialSummary);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<ExpenseCategory | undefined>();
  const [search, setSearch] = useState('');
  const [form] = Form.useForm<ExpenseFormValues>();

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ summary: 'true' });
      if (dateRange) {
        params.set('from', dateRange[0].format('YYYY-MM-DD'));
        params.set('to', dateRange[1].format('YYYY-MM-DD'));
      }
      if (categoryFilter) params.set('category', categoryFilter);

      const res = await fetch(`/api/badminton/expenses?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setExpenses(data.expenses || []);
        setSummary(data.summary);
      } else {
        message.error(data.error || 'Gagal memuat pengeluaran');
      }
    } catch {
      message.error('Gagal memuat pengeluaran');
    } finally {
      setLoading(false);
    }
  }, [dateRange, categoryFilter]);

  const handleSubmit = async (values: ExpenseFormValues) => {
    setSubmitting(true);
    try {
      const res = await fetch('/api/badminton/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transactionDate: values.transactionDate.toISOString(),
          category: values.category,
          description: values.description.trim(),
          amount: values.amount,
        }),
      });
      const data = await res.json();
      if (data.success) {
        message.success('Pengeluaran berhasil dicatat');
        form.resetFields();
        form.setFieldsValue({
          transactionDate: dayjs(),
          category: 'SHUTTLECOCK',
        });
        await fetchExpenses();
      } else {
        message.error(data.error || 'Gagal mencatat pengeluaran');
      }
    } catch {
      message.error('Gagal mencatat pengeluaran');
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (initialError) message.error(initialError);
  }, [initialError]);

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
      render: categoryLabel,
    },
    {
      title: 'Keterangan',
      dataIndex: 'description',
      ellipsis: true,
      responsive: ['md'],
    },
    {
      title: 'Nominal',
      dataIndex: 'amount',
      align: 'right',
      render: (v: number) => (
        <span className="bd-money" style={{ color: 'var(--bd-danger)', fontWeight: 600 }}>
          {formatCurrency(v)}
        </span>
      ),
      sorter: (a, b) => a.amount - b.amount,
    },
  ];

  const q = search.trim().toLowerCase();
  const filteredExpenses = expenses.filter((item) => {
    if (categoryFilter && item.category !== categoryFilter) return false;
    if (!q) return true;
    return (
      item.description.toLowerCase().includes(q) ||
      categoryLabel(item.category).toLowerCase().includes(q)
    );
  });

  const categoryBars = (summary?.byCategory ?? [])
    .slice()
    .sort((a, b) => b.total - a.total)
    .map((row) => ({
      label: categoryLabel(row.category),
      value: row.total,
      display: formatCurrency(row.total),
    }));

  return (
    <>
      <PageHeader
        title="Catat Pengeluaran"
        description="Shuttlecock, sewa lapangan, konsumsi, dan biaya operasional lainnya."
      />

      <div className="flex flex-col gap-4 lg:gap-6">
        <SectionCard title="Pengeluaran Baru">
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            initialValues={{
              transactionDate: dayjs(),
              category: 'SHUTTLECOCK',
            }}
          >
            <div className="bd-form-grid">
              <Form.Item
                name="transactionDate"
                label="Tanggal"
                rules={[{ required: true, message: 'Tanggal wajib diisi' }]}
              >
                <DatePicker showTime style={{ width: '100%' }} format="DD MMM YYYY HH:mm" />
              </Form.Item>
              <Form.Item
                name="category"
                label="Kategori"
                rules={[{ required: true, message: 'Kategori wajib dipilih' }]}
              >
                <Select options={EXPENSE_CATEGORIES} />
              </Form.Item>
              <Form.Item
                name="amount"
                label="Nominal"
                rules={[
                  { required: true, message: 'Nominal wajib diisi' },
                  {
                    validator: (_, value) =>
                      value > 0
                        ? Promise.resolve()
                        : Promise.reject('Nominal harus lebih dari 0'),
                  },
                ]}
              >
                <InputNumber
                  formatter={(v) =>
                    v ? `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : ''
                  }
                  parser={(v) => Number(String(v).replace(/\./g, '') || 0)}
                  style={{ width: '100%' }}
                  prefix="Rp"
                />
              </Form.Item>
              <Form.Item
                name="description"
                label="Keterangan"
                rules={[{ required: true, message: 'Keterangan wajib diisi' }]}
              >
                <Input placeholder="Contoh: Beli 1 dus shuttlecock" maxLength={200} />
              </Form.Item>
            </div>
            <Button
              className="bd-form-submit"
              type="primary"
              htmlType="submit"
              loading={submitting}
              icon={<PlusOutlined />}
              style={{ marginTop: 16 }}
            >
              Simpan Pengeluaran
            </Button>
          </Form>
        </SectionCard>

        {summary && (
          <div className="bd-kpi-grid">
            <div className="bd-kpi" data-hero="true">
              <div className="bd-kpi-note">Total Pengeluaran</div>
              <div
                className="bd-money"
                style={{ fontSize: 19, marginTop: 6, color: 'var(--bd-danger)' }}
              >
                {formatCurrency(summary.totalExpenses)}
              </div>
              <div className="bd-kpi-note">{summary.totalTransactions} transaksi</div>
            </div>
            <div className="bd-kpi">
              <div className="bd-kpi-note">Bulan Ini</div>
              <div className="bd-money" style={{ fontSize: 19, marginTop: 6 }}>
                {formatCurrency(summary.expensesThisMonth)}
              </div>
              <div className="bd-kpi-note">{summary.transactionsThisMonth} transaksi</div>
            </div>
            {categoryBars.length > 0 && (
              <div className="bd-kpi" style={{ gridColumn: 'span 2' }}>
                <div className="bd-kpi-note mb-2">Per Kategori</div>
                <BarList items={categoryBars} tone="brand" />
              </div>
            )}
          </div>
        )}

        <SectionCard
          title="Riwayat Pengeluaran"
          actions={
            <span className="bd-money" style={{ color: 'var(--bd-danger)' }}>
              {formatCurrency(filteredExpenses.reduce((s, r) => s + r.amount, 0))}
            </span>
          }
        >
          <div className="bd-toolbar mb-4">
            <Input
              prefix={<SearchOutlined />}
              placeholder="Cari keterangan..."
              allowClear
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="badminton-search"
              style={{ width: 240 }}
            />
            <RangePicker
              value={dateRange}
              onChange={(dates) => setDateRange(dates as [dayjs.Dayjs, dayjs.Dayjs] | null)}
              format="DD MMM YYYY"
              placeholder={['Dari', 'Sampai']}
            />
            <Select
              allowClear
              placeholder="Filter kategori"
              value={categoryFilter}
              onChange={setCategoryFilter}
              style={{ width: 200 }}
              options={EXPENSE_CATEGORIES}
            />
            <Button type="primary" onClick={fetchExpenses} loading={loading}>
              Terapkan
            </Button>
          </div>

          {filteredExpenses.length === 0 ? (
            <EmptyState>Belum ada pengeluaran tercatat.</EmptyState>
          ) : (
            <ResponsiveTable
              rowKey="id"
              loading={loading}
              dataSource={filteredExpenses}
              columns={expenseColumns}
              pagination={{ pageSize: 15, showSizeChanger: false }}
              mobileTitleColumnKey="transactionDate"
              summary={(pageData) => {
                const total = pageData.reduce((s, r) => s + r.amount, 0);
                return (
                  <Table.Summary.Row>
                    <Table.Summary.Cell index={0} colSpan={3}>
                      <Text strong>Total halaman ini</Text>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={3} align="right">
                      <Text strong>{formatCurrency(total)}</Text>
                    </Table.Summary.Cell>
                  </Table.Summary.Row>
                );
              }}
            />
          )}
        </SectionCard>
      </div>
    </>
  );
}
