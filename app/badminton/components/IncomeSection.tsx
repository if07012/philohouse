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
import type { IncomeCategory, IncomeRecord, IncomeSummary, PaymentMethod } from '../lib/types';
import { formatCurrency, formatDateTime } from '../lib/formatUtils';
import { ResponsiveTable } from './ResponsiveTable';
import { BarList, EmptyState, PageHeader, SectionCard } from './ui';

const { Text } = Typography;
const { RangePicker } = DatePicker;

const INCOME_CATEGORIES: { value: IncomeCategory; label: string }[] = [
  { value: 'DONATION', label: 'Donasi' },
  { value: 'SPONSOR', label: 'Sponsor' },
  { value: 'TOURNAMENT', label: 'Turnamen' },
  { value: 'MEMBERSHIP', label: 'Iuran' },
  { value: 'OTHER', label: 'Lainnya' },
];

const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
  { value: 'CASH', label: 'Cash' },
  { value: 'TRANSFER', label: 'Transfer' },
  { value: 'QRIS', label: 'QRIS' },
];

function categoryLabel(category: IncomeCategory | string): string {
  const found = INCOME_CATEGORIES.find((c) => c.value === category);
  return found?.label || category;
}

function methodLabel(method: string): string {
  const found = PAYMENT_METHODS.find((m) => m.value === method);
  return found?.label || method;
}

interface IncomeSectionProps {
  initialIncome: IncomeRecord[];
  initialSummary?: IncomeSummary;
  initialError?: string;
}

interface IncomeFormValues {
  transactionDate: dayjs.Dayjs;
  category: IncomeCategory;
  description: string;
  amount: number;
  paymentMethod: PaymentMethod;
}

export function IncomeSection({
  initialIncome,
  initialSummary,
  initialError,
}: IncomeSectionProps) {
  const [income, setIncome] = useState<IncomeRecord[]>(initialIncome);
  const [summary, setSummary] = useState<IncomeSummary | undefined>(initialSummary);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<IncomeCategory | undefined>();
  const [search, setSearch] = useState('');
  const [form] = Form.useForm<IncomeFormValues>();

  const fetchIncome = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ summary: 'true' });
      if (dateRange) {
        params.set('from', dateRange[0].format('YYYY-MM-DD'));
        params.set('to', dateRange[1].format('YYYY-MM-DD'));
      }
      if (categoryFilter) params.set('category', categoryFilter);

      const res = await fetch(`/api/badminton/income?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setIncome(data.income || []);
        setSummary(data.summary);
      } else {
        message.error(data.error || 'Gagal memuat pendapatan');
      }
    } catch {
      message.error('Gagal memuat pendapatan');
    } finally {
      setLoading(false);
    }
  }, [dateRange, categoryFilter]);

  const handleSubmit = async (values: IncomeFormValues) => {
    setSubmitting(true);
    try {
      const res = await fetch('/api/badminton/income', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transactionDate: values.transactionDate.toISOString(),
          category: values.category,
          description: values.description.trim(),
          amount: values.amount,
          paymentMethod: values.paymentMethod,
        }),
      });
      const data = await res.json();
      if (data.success) {
        message.success('Pendapatan berhasil dicatat');
        form.resetFields();
        form.setFieldsValue({
          transactionDate: dayjs(),
          category: 'OTHER',
          paymentMethod: 'TRANSFER',
        });
        await fetchIncome();
      } else {
        message.error(data.error || 'Gagal mencatat pendapatan');
      }
    } catch {
      message.error('Gagal mencatat pendapatan');
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (initialError) message.error(initialError);
  }, [initialError]);

  const incomeColumns: ColumnsType<IncomeRecord> = [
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
        <span className="bd-money" style={{ color: 'var(--bd-success)', fontWeight: 600 }}>
          {formatCurrency(v)}
        </span>
      ),
      sorter: (a, b) => a.amount - b.amount,
    },
    {
      title: 'Metode',
      dataIndex: 'paymentMethod',
      render: methodLabel,
      responsive: ['md'],
    },
  ];

  const q = search.trim().toLowerCase();
  const filteredIncome = income.filter((item) => {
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
        title="Catat Pendapatan"
        description="Pendapatan di luar tagihan member — donasi, sponsor, iuran khusus, dan lainnya."
      />

      <div className="flex flex-col gap-4 lg:gap-6">
        <SectionCard title="Pendapatan Baru" description="Pembayaran tagihan member dicatat dari tab Tagihan.">
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            initialValues={{
              transactionDate: dayjs(),
              category: 'OTHER',
              paymentMethod: 'TRANSFER',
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
                <Select options={INCOME_CATEGORIES} />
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
                name="paymentMethod"
                label="Metode"
                rules={[{ required: true, message: 'Metode wajib dipilih' }]}
              >
                <Select options={PAYMENT_METHODS} />
              </Form.Item>
            </div>
            <Form.Item
              name="description"
              label="Keterangan"
              style={{ marginTop: 16 }}
              rules={[{ required: true, message: 'Keterangan wajib diisi' }]}
            >
              <Input placeholder="Contoh: Donasi dari sponsor ABC" maxLength={200} />
            </Form.Item>
            <Button
              className="bd-form-submit"
              type="primary"
              htmlType="submit"
              loading={submitting}
              icon={<PlusOutlined />}
            >
              Simpan Pendapatan
            </Button>
          </Form>
        </SectionCard>

        {summary && (
          <div className="bd-kpi-grid">
            <div className="bd-kpi" data-hero="true">
              <div className="bd-kpi-note">Total Pendapatan Manual</div>
              <div
                className="bd-money"
                style={{ fontSize: 19, marginTop: 6, color: 'var(--bd-success)' }}
              >
                {formatCurrency(summary.totalIncome)}
              </div>
              <div className="bd-kpi-note">{summary.totalTransactions} transaksi</div>
            </div>
            <div className="bd-kpi">
              <div className="bd-kpi-note">Bulan Ini</div>
              <div className="bd-money" style={{ fontSize: 19, marginTop: 6 }}>
                {formatCurrency(summary.incomeThisMonth)}
              </div>
              <div className="bd-kpi-note">{summary.transactionsThisMonth} transaksi</div>
            </div>
            {categoryBars.length > 0 && (
              <div className="bd-kpi" style={{ gridColumn: 'span 2' }}>
                <div className="bd-kpi-note mb-2">Per Kategori</div>
                <BarList items={categoryBars} tone="accent" />
              </div>
            )}
          </div>
        )}

        <SectionCard
          title="Riwayat Pendapatan"
          actions={
            <span className="bd-money" style={{ color: 'var(--bd-success)' }}>
              {formatCurrency(filteredIncome.reduce((s, r) => s + r.amount, 0))}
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
              style={{ width: 180 }}
              options={INCOME_CATEGORIES}
            />
            <Button type="primary" onClick={fetchIncome} loading={loading}>
              Terapkan
            </Button>
          </div>

          {filteredIncome.length === 0 ? (
            <EmptyState>Belum ada pendapatan tercatat.</EmptyState>
          ) : (
            <ResponsiveTable
              rowKey="id"
              loading={loading}
              dataSource={filteredIncome}
              columns={incomeColumns}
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
                    <Table.Summary.Cell index={4} />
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
