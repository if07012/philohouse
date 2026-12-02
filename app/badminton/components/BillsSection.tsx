'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Button,
  DatePicker,
  Drawer,
  Form,
  Input,
  InputNumber,
  Segmented,
  Select,
  Table,
  message,
} from 'antd';
import {
  DownOutlined,
  InboxOutlined,
  PayCircleOutlined,
  RightOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import type {
  BillWithPayments,
  MemberBillWithDetails,
  MemberPaymentSummary,
  PaymentMethod,
} from '../lib/types';
import { formatCurrency, formatDateTime } from '../lib/formatUtils';
import { ResponsiveTable } from './ResponsiveTable';
import { usePanelWidth } from '../lib/useIsMobile';
import {
  EmptyState,
  PageHeader,
  SectionCard,
  StatusBadge,
} from './ui';

interface GroupedMemberBills {
  memberId: string;
  memberName: string;
  bills: MemberBillWithDetails[];
  totalOutstanding: number;
}

interface BillsSectionProps {
  initialBills: MemberBillWithDetails[];
  initialGrouped: GroupedMemberBills[];
  initialError?: string;
}

const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
  { value: 'CASH', label: 'Cash' },
  { value: 'TRANSFER', label: 'Transfer' },
  { value: 'QRIS', label: 'QRIS' },
];

function methodLabel(method: string): string {
  const found = PAYMENT_METHODS.find((m) => m.value === method);
  return found?.label || method;
}

interface PaymentFormValues {
  amount: number;
  paymentMethod: PaymentMethod;
  paymentDate: dayjs.Dayjs;
  note?: string;
}

function computeAllocations(
  bills: { id: string; gameDate: string; outstandingAmount: number }[],
  amount: number
) {
  const outstanding = bills
    .filter((b) => b.outstandingAmount > 0)
    .sort((a, b) => a.gameDate.localeCompare(b.gameDate));

  let remaining = amount;
  const allocations: {
    billId: string;
    gameDate: string;
    outstandingAmount: number;
    allocatedAmount: number;
  }[] = [];

  for (const bill of outstanding) {
    if (remaining <= 0) break;
    const allocatedAmount = Math.min(remaining, bill.outstandingAmount);
    if (allocatedAmount <= 0) continue;
    allocations.push({
      billId: bill.id,
      gameDate: bill.gameDate,
      outstandingAmount: bill.outstandingAmount,
      allocatedAmount,
    });
    remaining -= allocatedAmount;
  }

  return allocations;
}

export function BillsSection({
  initialBills,
  initialGrouped,
  initialError,
}: BillsSectionProps) {
  const [bills, setBills] = useState<MemberBillWithDetails[]>(initialBills);
  const [grouped, setGrouped] = useState<GroupedMemberBills[]>(initialGrouped);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string | undefined>();
  const [view, setView] = useState<'member' | 'all'>('member');
  const [hidePaid, setHidePaid] = useState(true);
  const [expandedMembers, setExpandedMembers] = useState<Set<string>>(new Set());

  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedBill, setSelectedBill] = useState<BillWithPayments | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [paymentForm] = Form.useForm<PaymentFormValues>();

  const [memberPayOpen, setMemberPayOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<MemberPaymentSummary | null>(null);
  const [memberLoading, setMemberLoading] = useState(false);
  const [memberSubmitting, setMemberSubmitting] = useState(false);
  const [memberPaymentForm] = Form.useForm<PaymentFormValues>();
  const [previewAmount, setPreviewAmount] = useState<number>(0);
  const detailDrawerWidth = usePanelWidth(560);
  const memberDrawerWidth = usePanelWidth(600);

  const fetchBills = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ grouped: 'true' });
      if (statusFilter) params.set('status', statusFilter);
      const res = await fetch(`/api/badminton/bills?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setBills(data.bills || []);
        setGrouped(data.grouped || []);
      } else {
        message.error(data.error || 'Gagal memuat tagihan');
      }
    } catch {
      message.error('Gagal memuat tagihan');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  const fetchBillDetail = useCallback(async (billId: string) => {
    setDetailLoading(true);
    try {
      const res = await fetch(`/api/badminton/bills/${billId}`);
      const data = await res.json();
      if (data.success && data.bill) {
        setSelectedBill(data.bill);
        paymentForm.setFieldsValue({
          amount: data.bill.outstandingAmount,
          paymentMethod: 'TRANSFER',
          paymentDate: dayjs(),
          note: '',
        });
      } else {
        message.error(data.error || 'Gagal memuat detail tagihan');
      }
    } catch {
      message.error('Gagal memuat detail tagihan');
    } finally {
      setDetailLoading(false);
    }
  }, [paymentForm]);

  const openBillDetail = (bill: MemberBillWithDetails) => {
    setDetailOpen(true);
    setSelectedBill(null);
    fetchBillDetail(bill.id);
  };

  const fetchMemberSummary = useCallback(async (memberId: string) => {
    setMemberLoading(true);
    try {
      const res = await fetch(`/api/badminton/payments/member?memberId=${memberId}`);
      const data = await res.json();
      if (data.success && data.summary) {
        setSelectedMember(data.summary);
        memberPaymentForm.setFieldsValue({
          amount: data.summary.totalOutstanding,
          paymentMethod: 'TRANSFER',
          paymentDate: dayjs(),
          note: '',
        });
        setPreviewAmount(data.summary.totalOutstanding);
      } else {
        message.error(data.error || 'Gagal memuat tagihan member');
      }
    } catch {
      message.error('Gagal memuat tagihan member');
    } finally {
      setMemberLoading(false);
    }
  }, [memberPaymentForm]);

  const openMemberPayment = (group: GroupedMemberBills) => {
    setMemberPayOpen(true);
    setSelectedMember(null);
    fetchMemberSummary(group.memberId);
  };

  const handleMemberPayment = async (values: PaymentFormValues) => {
    if (!selectedMember) return;
    setMemberSubmitting(true);
    try {
      const res = await fetch('/api/badminton/payments/member', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          memberId: selectedMember.memberId,
          amount: values.amount,
          paymentMethod: values.paymentMethod,
          paymentDate: values.paymentDate.toISOString(),
          note: values.note?.trim(),
        }),
      });
      const data = await res.json();
      if (data.success) {
        const count = data.allocations?.length || data.payments?.length || 1;
        message.success(
          `Pembayaran ${formatCurrency(values.amount)} dicatat ke ${count} tagihan`
        );
        await fetchMemberSummary(selectedMember.memberId);
        await fetchBills();
      } else {
        message.error(data.error || 'Gagal mencatat pembayaran');
      }
    } catch {
      message.error('Gagal mencatat pembayaran');
    } finally {
      setMemberSubmitting(false);
    }
  };

  const handlePayment = async (values: PaymentFormValues) => {
    if (!selectedBill) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/badminton/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          memberBillId: selectedBill.id,
          amount: values.amount,
          paymentMethod: values.paymentMethod,
          paymentDate: values.paymentDate.toISOString(),
          note: values.note?.trim(),
        }),
      });
      const data = await res.json();
      if (data.success) {
        message.success('Pembayaran berhasil dicatat');
        await fetchBillDetail(selectedBill.id);
        await fetchBills();
      } else {
        message.error(data.error || 'Gagal mencatat pembayaran');
      }
    } catch {
      message.error('Gagal mencatat pembayaran');
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (initialError) message.error(initialError);
  }, [initialError]);

  const q = search.trim().toLowerCase();

  const filteredGrouped = grouped.filter(
    (g) =>
      (!q || g.memberName.toLowerCase().includes(q)) &&
      (!hidePaid || g.bills.some((b) => b.paymentStatus !== 'PAID'))
  );

  const filteredBills = useMemo(
    () =>
      bills.filter((b) => {
        const matchSearch = !q || b.memberName.toLowerCase().includes(q);
        const matchStatus = !statusFilter || b.paymentStatus === statusFilter;
        const matchHidePaid = !hidePaid || b.paymentStatus !== 'PAID';
        return matchSearch && matchStatus && matchHidePaid;
      }),
    [bills, q, statusFilter, hidePaid]
  );

  const stats = useMemo(() => {
    const total = bills.reduce((s, b) => s + b.billAmount, 0);
    const paid = bills.reduce((s, b) => s + b.paidAmount, 0);
    const outstanding = bills.reduce((s, b) => s + b.outstandingAmount, 0);
    return {
      total,
      paid,
      outstanding,
      counts: {
        PAID: bills.filter((b) => b.paymentStatus === 'PAID').length,
        PARTIAL: bills.filter((b) => b.paymentStatus === 'PARTIAL').length,
        UNPAID: bills.filter((b) => b.paymentStatus === 'UNPAID').length,
      },
    };
  }, [bills]);

  const billColumns: ColumnsType<MemberBillWithDetails> = [
    {
      title: 'Tanggal Main',
      key: 'gameDate',
      render: (_, r) => (
        <div>
          <div className="bd-name">{formatDateTime(r.gameDate)}</div>
          <div className="text-xs" style={{ color: 'var(--bd-muted)' }}>
            {r.gameLocation || 'Tanpa lokasi'}
          </div>
        </div>
      ),
    },
    {
      title: 'Biaya Hadir',
      dataIndex: 'attendanceFeeAmount',
      align: 'right',
      render: (v: number) => (
        <span className="bd-money">{v > 0 ? formatCurrency(v) : '—'}</span>
      ),
      responsive: ['lg'],
    },
    {
      title: 'Shuttlecock',
      dataIndex: 'shuttlecockFeeAmount',
      align: 'right',
      render: (v: number) => <span className="bd-money">{formatCurrency(v)}</span>,
      responsive: ['lg'],
    },
    {
      title: 'Total',
      dataIndex: 'billAmount',
      align: 'right',
      render: (v: number) => <span className="bd-money">{formatCurrency(v)}</span>,
    },
    {
      title: 'Dibayar',
      dataIndex: 'paidAmount',
      align: 'right',
      render: (v: number) => (
        <span className="bd-money" style={{ color: v > 0 ? 'var(--bd-success)' : undefined }}>
          {v > 0 ? formatCurrency(v) : '—'}
        </span>
      ),
      responsive: ['md'],
    },
    {
      title: 'Sisa',
      dataIndex: 'outstandingAmount',
      align: 'right',
      render: (v: number) => (
        <span className="bd-money" style={{ color: v > 0 ? 'var(--bd-danger)' : undefined }}>
          {formatCurrency(v)}
        </span>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'paymentStatus',
      width: 140,
      render: (s: string) => <StatusBadge status={s} />,
    },
    {
      title: '',
      key: 'actions',
      width: 90,
      align: 'right',
      render: (_, record) => (
        <Button type="link" size="small" onClick={() => openBillDetail(record)}>
          {record.paymentStatus === 'PAID' ? 'Detail' : 'Bayar'}
        </Button>
      ),
    },
  ];

  const allBillColumns: ColumnsType<MemberBillWithDetails> = [
    {
      title: 'Member',
      dataIndex: 'memberName',
      key: 'memberName',
      render: (v: string) => <span className="bd-name">{v}</span>,
    },
    {
      title: 'Tanggal',
      key: 'gameDate',
      render: (_, r) => <span className="bd-money">{formatDateTime(r.gameDate)}</span>,
    },
    {
      title: 'Total',
      dataIndex: 'billAmount',
      align: 'right',
      render: (v: number) => <span className="bd-money">{formatCurrency(v)}</span>,
    },
    {
      title: 'Dibayar',
      dataIndex: 'paidAmount',
      align: 'right',
      render: (v: number) => (
        <span className="bd-money" style={{ color: v > 0 ? 'var(--bd-success)' : undefined }}>
          {v > 0 ? formatCurrency(v) : '—'}
        </span>
      ),
      responsive: ['md'],
    },
    {
      title: 'Sisa',
      dataIndex: 'outstandingAmount',
      align: 'right',
      render: (v: number) => (
        <span className="bd-money" style={{ color: v > 0 ? 'var(--bd-danger)' : undefined }}>
          {formatCurrency(v)}
        </span>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'paymentStatus',
      width: 140,
      render: (s: string) => <StatusBadge status={s} />,
    },
    {
      title: '',
      key: 'actions',
      width: 90,
      align: 'right',
      render: (_, record) => (
        <Button type="link" size="small" onClick={() => openBillDetail(record)}>
          {record.paymentStatus === 'PAID' ? 'Detail' : 'Bayar'}
        </Button>
      ),
    },
  ];

  const renderBillCard = (record: MemberBillWithDetails) => (
    <>
      <div className="bd-mcard-top">
        <div className="min-w-0 flex-1">
          <div className="bd-mcard-title">{formatDateTime(record.gameDate)}</div>
          <div className="bd-mcard-sub">{record.gameLocation || 'Tanpa lokasi'}</div>
        </div>
        <StatusBadge status={record.paymentStatus} />
      </div>

      <div className="bd-mcard-grid">
        <div>
          <div className="bd-mcard-label">Total</div>
          <div className="bd-mcard-value bd-money">{formatCurrency(record.billAmount)}</div>
        </div>
        <div>
          <div className="bd-mcard-label">Dibayar</div>
          <div
            className="bd-mcard-value bd-money"
            style={{ color: record.paidAmount > 0 ? 'var(--bd-success)' : undefined }}
          >
            {record.paidAmount > 0 ? formatCurrency(record.paidAmount) : '—'}
          </div>
        </div>
        <div>
          <div className="bd-mcard-label">Sisa</div>
          <div
            className="bd-mcard-value bd-money"
            style={{ color: record.outstandingAmount > 0 ? 'var(--bd-danger)' : undefined }}
          >
            {formatCurrency(record.outstandingAmount)}
          </div>
        </div>
        <div>
          <div className="bd-mcard-label">Biaya hadir</div>
          <div className="bd-mcard-value bd-money">
            {record.attendanceFeeAmount > 0 ? formatCurrency(record.attendanceFeeAmount) : '—'}
          </div>
        </div>
      </div>

      <div className="bd-mcard-actions">
        <Button type="primary" onClick={() => openBillDetail(record)}>
          {record.paymentStatus === 'PAID' ? 'Lihat Detail' : 'Bayar Tagihan'}
        </Button>
      </div>
    </>
  );

  return (
    <>
      <PageHeader
        title="Tagihan"
        description="Biaya hadir dikenakan sekali per member per hari. Pembayaran dialokasikan otomatis ke tagihan terlama."
        actions={
          <Button onClick={() => fetchBills()} loading={loading}>
            Refresh
          </Button>
        }
      />

      <div className="flex flex-col gap-4 lg:gap-6">
        <div className="bd-kpi-grid">
          <div className="bd-kpi" data-hero="true">
            <div className="bd-kpi-note">Total Tagihan</div>
            <div className="bd-money" style={{ fontSize: 19, marginTop: 6 }}>
              {formatCurrency(stats.total)}
            </div>
            <div className="bd-kpi-note">{bills.length} tagihan</div>
          </div>
          <div className="bd-kpi">
            <div className="bd-kpi-note">Sudah Dibayar</div>
            <div
              className="bd-money"
              style={{ fontSize: 19, marginTop: 6, color: 'var(--bd-success)' }}
            >
              {formatCurrency(stats.paid)}
            </div>
            <div className="bd-kpi-note">{stats.counts.PAID} tagihan lunas</div>
          </div>
          <div className="bd-kpi">
            <div className="bd-kpi-note">Belum Dibayar</div>
            <div
              className="bd-money"
              style={{ fontSize: 19, marginTop: 6, color: 'var(--bd-warning)' }}
            >
              {formatCurrency(stats.outstanding)}
            </div>
            <div className="bd-kpi-note">
              {stats.counts.UNPAID} belum bayar · {stats.counts.PARTIAL} sebagian
            </div>
          </div>
          <div className="bd-kpi">
            <div className="bd-kpi-note">Member dengan Sisa</div>
            <div className="bd-money" style={{ fontSize: 19, marginTop: 6 }}>
              {grouped.filter((g) => g.totalOutstanding > 0).length}
            </div>
            <div className="bd-kpi-note">Bisa bayar sekaligus</div>
          </div>
        </div>

        <SectionCard>
          <div className="bd-toolbar mb-4">
            <Input
              prefix={<SearchOutlined />}
              placeholder="Cari member..."
              allowClear
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="badminton-search"
              style={{ width: 240 }}
            />
            <Select
              allowClear
              placeholder="Filter status"
              value={statusFilter}
              onChange={setStatusFilter}
              style={{ width: 170 }}
              options={[
                { value: 'UNPAID', label: 'Belum Bayar' },
                { value: 'PARTIAL', label: 'Sebagian' },
                { value: 'PAID', label: 'Lunas' },
              ]}
            />
            <label className="flex items-center gap-2 text-sm" style={{ color: 'var(--bd-muted)' }}>
              <input
                type="checkbox"
                checked={hidePaid}
                onChange={(e) => setHidePaid(e.target.checked)}
              />
              Sembunyikan yang lunas
            </label>
            <div className="ml-auto">
              <Segmented
                value={view}
                onChange={(v) => setView(v as 'member' | 'all')}
                options={[
                  { value: 'member', label: 'Per Member' },
                  { value: 'all', label: 'Semua Tagihan' },
                ]}
              />
            </div>
          </div>

          {view === 'member' ? (
            filteredGrouped.length === 0 ? (
              <EmptyState icon={<InboxOutlined />}>Belum ada tagihan.</EmptyState>
            ) : (
              <div className="flex flex-col gap-3">
                {filteredGrouped.map((group) => {
                  const visibleBills = hidePaid
                    ? group.bills.filter((b) => b.paymentStatus !== 'PAID')
                    : group.bills;
                  const expanded = expandedMembers.has(group.memberId);
                  return (
                  <div
                    key={group.memberId}
                    className="bd-card"
                    style={{ padding: 16, borderRadius: 'var(--bd-radius-xl)' }}
                  >
                    <div className="flex items-center flex-wrap gap-3">
                      <Button
                        type="text"
                        size="small"
                        aria-label={expanded ? 'Tutup detail' : 'Buka detail'}
                        aria-expanded={expanded}
                        onClick={() => {
                          setExpandedMembers((prev) => {
                            const next = new Set(prev);
                            if (next.has(group.memberId)) next.delete(group.memberId);
                            else next.add(group.memberId);
                            return next;
                          });
                        }}
                        disabled={visibleBills.length === 0}
                        icon={expanded ? <DownOutlined /> : <RightOutlined />}
                      />
                      <div className="min-w-0">
                        <div className="bd-name">{group.memberName}</div>
                        <div className="bd-section-sub">
                          {group.bills.length} tagihan ·{' '}
                          {group.bills.filter((b) => b.outstandingAmount > 0).length} belum
                          lunas
                        </div>
                      </div>
                      <div className="ml-auto flex items-center gap-3">
                        <div className="text-right">
                          <div className="bd-kpi-note">Sisa</div>
                          <div
                            className="bd-money"
                            style={{
                              fontSize: 15,
                              color:
                                group.totalOutstanding > 0
                                  ? 'var(--bd-danger)'
                                  : 'var(--bd-success)',
                            }}
                          >
                            {formatCurrency(group.totalOutstanding)}
                          </div>
                        </div>
                        {group.totalOutstanding > 0 ? (
                          <Button
                            type="primary"
                            size="small"
                            icon={<PayCircleOutlined />}
                            onClick={() => openMemberPayment(group)}
                          >
                            Bayar
                          </Button>
                        ) : (
                          <StatusBadge status="PAID" />
                        )}
                      </div>
                    </div>

                    {expanded && visibleBills.length > 0 && (
                      <div className="mt-4">
                        <ResponsiveTable
                          rowKey="id"
                          size="small"
                          pagination={false}
                          columns={billColumns}
                          dataSource={visibleBills}
                          mobileTitleColumnKey="gameDate"
                          renderMobileCard={renderBillCard}
                        />
                      </div>
                    )}
                  </div>
                  );
                })}
              </div>
            )
          ) : (
            <ResponsiveTable
              rowKey="id"
              loading={loading}
              dataSource={filteredBills}
              columns={allBillColumns}
              pagination={{ pageSize: 10, showSizeChanger: false }}
              mobileTitleColumnKey="memberName"
              renderMobileCard={(record) => (
                <>
                  <div className="bd-mcard-top">
                    <div className="min-w-0 flex-1">
                      <div className="bd-mcard-title">{record.memberName}</div>
                      <div className="bd-mcard-sub">
                        {formatDateTime(record.gameDate)} · {record.gameLocation || 'Tanpa lokasi'}
                      </div>
                    </div>
                    <StatusBadge status={record.paymentStatus} />
                  </div>
                  <div className="bd-mcard-grid">
                    <div>
                      <div className="bd-mcard-label">Total</div>
                      <div className="bd-mcard-value bd-money">
                        {formatCurrency(record.billAmount)}
                      </div>
                    </div>
                    <div>
                      <div className="bd-mcard-label">Sisa</div>
                      <div
                        className="bd-mcard-value bd-money"
                        style={{
                          color: record.outstandingAmount > 0 ? 'var(--bd-danger)' : undefined,
                        }}
                      >
                        {formatCurrency(record.outstandingAmount)}
                      </div>
                    </div>
                  </div>
                  <div className="bd-mcard-actions">
                    <Button type="primary" onClick={() => openBillDetail(record)}>
                      {record.paymentStatus === 'PAID' ? 'Lihat Detail' : 'Bayar Tagihan'}
                    </Button>
                  </div>
                </>
              )}
            />
          )}
        </SectionCard>
      </div>

      <Drawer
        title="Detail Tagihan"
        open={detailOpen}
        onClose={() => {
          setDetailOpen(false);
          setSelectedBill(null);
          paymentForm.resetFields();
        }}
        size={detailDrawerWidth}
        loading={detailLoading}
      >
        {selectedBill && (
          <div className="flex flex-col gap-6">
            <div className="flex items-start gap-3">
              <div className="min-w-0">
                <div className="bd-section-title">{selectedBill.memberName}</div>
                <div className="bd-section-sub">
                  {formatDateTime(selectedBill.gameDate)} ·{' '}
                  {selectedBill.gameLocation || 'Tanpa lokasi'}
                </div>
              </div>
              <div className="ml-auto">
                <StatusBadge status={selectedBill.paymentStatus} />
              </div>
            </div>

            <div className="bd-total-block">
              <div className="bd-total-row">
                <span>Biaya hadir</span>
                <span className="bd-money">
                  {selectedBill.attendanceFeeAmount > 0
                    ? formatCurrency(selectedBill.attendanceFeeAmount)
                    : '—'}
                </span>
              </div>
              <div className="bd-total-row">
                <span>Shuttlecock</span>
                <span className="bd-money">
                  {formatCurrency(selectedBill.shuttlecockFeeAmount)}
                </span>
              </div>
              <div className="bd-total-row">
                <span>Sudah dibayar</span>
                <span className="bd-money">{formatCurrency(selectedBill.paidAmount)}</span>
              </div>
              <div className="bd-total-row" data-emphasis="true">
                <span>Sisa tagihan</span>
                <span
                  className="bd-money"
                  style={{
                    color:
                      selectedBill.outstandingAmount > 0
                        ? 'var(--bd-danger)'
                        : 'var(--bd-success)',
                  }}
                >
                  {formatCurrency(selectedBill.outstandingAmount)}
                </span>
              </div>
            </div>

            {selectedBill.outstandingAmount > 0 && (
              <SectionCard title="Catat Pembayaran">
                <Form
                  form={paymentForm}
                  layout="vertical"
                  onFinish={handlePayment}
                  initialValues={{
                    paymentMethod: 'TRANSFER',
                    paymentDate: dayjs(),
                  }}
                >
                  <Form.Item
                    name="amount"
                    label="Nominal Dibayar"
                    rules={[
                      { required: true, message: 'Nominal wajib diisi' },
                      {
                        validator: (_, value) => {
                          if (value <= 0) return Promise.reject('Nominal harus lebih dari 0');
                          if (value > selectedBill.outstandingAmount) {
                            return Promise.reject(
                              `Maksimal ${formatCurrency(selectedBill.outstandingAmount)}`
                            );
                          }
                          return Promise.resolve();
                        },
                      },
                    ]}
                  >
                    <InputNumber
                      min={1}
                      max={selectedBill.outstandingAmount}
                      formatter={(v) =>
                        v ? `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : ''
                      }
                      parser={(v) => Number(v?.replace(/\./g, '') || 0)}
                      style={{ width: '100%' }}
                      prefix="Rp"
                    />
                  </Form.Item>
                  <div className="bd-form-grid">
                    <Form.Item
                      name="paymentMethod"
                      label="Metode Pembayaran"
                      rules={[{ required: true, message: 'Metode wajib dipilih' }]}
                    >
                      <Select options={PAYMENT_METHODS} />
                    </Form.Item>
                    <Form.Item
                      name="paymentDate"
                      label="Tanggal Bayar"
                      rules={[{ required: true, message: 'Tanggal wajib diisi' }]}
                    >
                      <DatePicker
                        showTime
                        style={{ width: '100%' }}
                        format="DD MMM YYYY HH:mm"
                      />
                    </Form.Item>
                  </div>
                  <Form.Item name="note" label="Catatan (opsional)">
                    <Input.TextArea
                      rows={2}
                      placeholder="Contoh: Bayar via BCA, transfer dari Budi"
                      maxLength={200}
                      showCount
                    />
                  </Form.Item>
                  <Button type="primary" htmlType="submit" loading={submitting} block>
                    Simpan Pembayaran
                  </Button>
                </Form>
              </SectionCard>
            )}

            <div>
              <div className="bd-section-title mb-2">Riwayat Pembayaran</div>
              {selectedBill.payments.length === 0 ? (
                <EmptyState icon={<PayCircleOutlined />}>Belum ada pembayaran.</EmptyState>
              ) : (
                <div className="badminton-table-scroll">
                  <Table
                    rowKey="id"
                    size="small"
                    pagination={false}
                    dataSource={selectedBill.payments}
                    scroll={{ x: 'max-content' }}
                    columns={[
                      {
                        title: 'Tanggal',
                        dataIndex: 'paymentDate',
                        render: (v: string) => (
                          <span className="bd-money">{formatDateTime(v)}</span>
                        ),
                      },
                      {
                        title: 'Nominal',
                        dataIndex: 'amount',
                        align: 'right',
                        render: (v: number) => (
                          <span className="bd-money">{formatCurrency(v)}</span>
                        ),
                      },
                      {
                        title: 'Metode',
                        dataIndex: 'paymentMethod',
                        render: methodLabel,
                      },
                      { title: 'Catatan', dataIndex: 'note', render: (v) => v || '-' },
                    ]}
                  />
                </div>
              )}
            </div>
          </div>
        )}
      </Drawer>

      <Drawer
        title="Bayar per Member"
        open={memberPayOpen}
        onClose={() => {
          setMemberPayOpen(false);
          setSelectedMember(null);
          memberPaymentForm.resetFields();
          setPreviewAmount(0);
        }}
        size={memberDrawerWidth}
        loading={memberLoading}
      >
        {selectedMember && (
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-3">
              <div className="min-w-0">
                <div className="bd-section-title">{selectedMember.memberName}</div>
                <div className="bd-section-sub">
                  {selectedMember.bills.filter((b) => b.outstandingAmount > 0).length} tagihan
                  belum lunas
                </div>
              </div>
            </div>

            <div className="bd-total-block">
              <div className="bd-total-row">
                <span>Total tagihan</span>
                <span className="bd-money">{formatCurrency(selectedMember.totalBilled)}</span>
              </div>
              <div className="bd-total-row">
                <span>Sudah dibayar</span>
                <span className="bd-money">{formatCurrency(selectedMember.totalPaid)}</span>
              </div>
              <div className="bd-total-row" data-emphasis="true">
                <span>Sisa tagihan</span>
                <span
                  className="bd-money"
                  style={{
                    color:
                      selectedMember.totalOutstanding > 0
                        ? 'var(--bd-danger)'
                        : 'var(--bd-success)',
                  }}
                >
                  {formatCurrency(selectedMember.totalOutstanding)}
                </span>
              </div>
            </div>

            <div>
              <div className="bd-section-title mb-2">Daftar Tagihan</div>
              <ResponsiveTable
                rowKey="id"
                size="small"
                pagination={false}
                dataSource={selectedMember.bills.filter((b) => b.paymentStatus !== 'PAID')}
                mobileTitleColumnKey="gameDate"
                columns={[
                  {
                    title: 'Tanggal Main',
                    key: 'gameDate',
                    dataIndex: 'gameDate',
                    render: (v: string) => <span className="bd-money">{formatDateTime(v)}</span>,
                  },
                  {
                    title: 'Total',
                    dataIndex: 'billAmount',
                    align: 'right',
                    render: (v: number) => <span className="bd-money">{formatCurrency(v)}</span>,
                  },
                  {
                    title: 'Sisa',
                    dataIndex: 'outstandingAmount',
                    align: 'right',
                    render: (v: number) => (
                      <span
                        className="bd-money"
                        style={{ color: v > 0 ? 'var(--bd-danger)' : undefined }}
                      >
                        {formatCurrency(v)}
                      </span>
                    ),
                  },
                  {
                    title: 'Status',
                    dataIndex: 'paymentStatus',
                    render: (s: string) => <StatusBadge status={s} />,
                  },
                ]}
              />
            </div>

            {selectedMember.totalOutstanding > 0 && (
              <SectionCard title="Catat Pembayaran">
                <Form
                  form={memberPaymentForm}
                  layout="vertical"
                  onFinish={handleMemberPayment}
                  onValuesChange={(_, all) => {
                    if (typeof all.amount === 'number') setPreviewAmount(all.amount);
                  }}
                  initialValues={{
                    paymentMethod: 'TRANSFER',
                    paymentDate: dayjs(),
                  }}
                >
                  <Form.Item
                    name="amount"
                    label="Nominal Dibayar"
                    extra={`Maksimal ${formatCurrency(selectedMember.totalOutstanding)} — dialokasikan otomatis ke tagihan terlama`}
                    rules={[
                      { required: true, message: 'Nominal wajib diisi' },
                      {
                        validator: (_, value) => {
                          if (value <= 0) return Promise.reject('Nominal harus lebih dari 0');
                          if (value > selectedMember.totalOutstanding) {
                            return Promise.reject(
                              `Maksimal ${formatCurrency(selectedMember.totalOutstanding)}`
                            );
                          }
                          return Promise.resolve();
                        },
                      },
                    ]}
                  >
                    <InputNumber
                      min={1}
                      max={selectedMember.totalOutstanding}
                      formatter={(v) =>
                        v ? `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : ''
                      }
                      parser={(v) => Number(v?.replace(/\./g, '') || 0)}
                      style={{ width: '100%' }}
                      prefix="Rp"
                    />
                  </Form.Item>

                  {previewAmount > 0 && previewAmount <= selectedMember.totalOutstanding && (
                    <div className="mb-4">
                      <div className="bd-section-title mb-2">Preview Alokasi</div>
                      <ResponsiveTable
                        rowKey="billId"
                        size="small"
                        pagination={false}
                        dataSource={computeAllocations(selectedMember.bills, previewAmount)}
                        mobileTitleColumnKey="gameDate"
                        columns={[
                          {
                            title: 'Tanggal Main',
                            key: 'gameDate',
                            dataIndex: 'gameDate',
                            render: (v: string) => (
                              <span className="bd-money">{formatDateTime(v)}</span>
                            ),
                          },
                          {
                            title: 'Sisa Tagihan',
                            dataIndex: 'outstandingAmount',
                            align: 'right',
                            render: (v: number) => (
                              <span className="bd-money">{formatCurrency(v)}</span>
                            ),
                          },
                          {
                            title: 'Dialokasikan',
                            dataIndex: 'allocatedAmount',
                            align: 'right',
                            render: (v: number) => (
                              <span className="bd-money" style={{ fontWeight: 600 }}>
                                {formatCurrency(v)}
                              </span>
                            ),
                          },
                        ]}
                      />
                    </div>
                  )}

                  <div className="bd-form-grid">
                    <Form.Item
                      name="paymentMethod"
                      label="Metode Pembayaran"
                      rules={[{ required: true, message: 'Metode wajib dipilih' }]}
                    >
                      <Select options={PAYMENT_METHODS} />
                    </Form.Item>
                    <Form.Item
                      name="paymentDate"
                      label="Tanggal Bayar"
                      rules={[{ required: true, message: 'Tanggal wajib diisi' }]}
                    >
                      <DatePicker
                        showTime
                        style={{ width: '100%' }}
                        format="DD MMM YYYY HH:mm"
                      />
                    </Form.Item>
                  </div>
                  <Form.Item name="note" label="Catatan (opsional)">
                    <Input.TextArea
                      rows={2}
                      placeholder="Contoh: Bayar 2 pertandingan sekaligus via transfer"
                      maxLength={200}
                      showCount
                    />
                  </Form.Item>
                  <Button type="primary" htmlType="submit" loading={memberSubmitting} block>
                    Simpan Pembayaran
                  </Button>
                </Form>
              </SectionCard>
            )}

            <div>
              <div className="bd-section-title mb-2">Riwayat Pembayaran</div>
              {selectedMember.payments.length === 0 ? (
                <EmptyState icon={<PayCircleOutlined />}>Belum ada pembayaran.</EmptyState>
              ) : (
                <div className="badminton-table-scroll">
                  <Table
                    rowKey="id"
                    size="small"
                    pagination={false}
                    dataSource={selectedMember.payments}
                    scroll={{ x: 'max-content' }}
                    columns={[
                      {
                        title: 'Tanggal',
                        dataIndex: 'paymentDate',
                        render: (v: string) => (
                          <span className="bd-money">{formatDateTime(v)}</span>
                        ),
                        responsive: ['md'],
                      },
                      {
                        title: 'Tanggal Main',
                        dataIndex: 'gameDate',
                        render: (v: string) => (
                          <span className="bd-money">{formatDateTime(v)}</span>
                        ),
                      },
                      {
                        title: 'Nominal',
                        dataIndex: 'amount',
                        align: 'right',
                        render: (v: number) => (
                          <span className="bd-money">{formatCurrency(v)}</span>
                        ),
                      },
                      {
                        title: 'Metode',
                        dataIndex: 'paymentMethod',
                        render: methodLabel,
                      },
                      {
                        title: 'Catatan',
                        dataIndex: 'note',
                        render: (v) => v || '-',
                        responsive: ['lg'],
                      },
                    ]}
                  />
                </div>
              )}
            </div>
          </div>
        )}
      </Drawer>
    </>
  );
}
