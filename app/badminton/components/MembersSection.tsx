'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Button,
  DatePicker,
  Drawer,
  Dropdown,
  Form,
  Input,
  Modal,
  Select,
  Switch,
  Table,
  message,
} from 'antd';
import {
  DownOutlined,
  EditOutlined,
  EyeOutlined,
  InboxOutlined,
  PlusOutlined,
  StopOutlined,
  UserOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import type {
  MemberWithSummary,
  AttendanceRecord,
  BillRecord,
  PaymentRecord,
} from '../lib/types';
import { formatCurrency, formatDate, initials } from '../lib/formatUtils';
import { ResponsiveTable } from './ResponsiveTable';
import { usePanelWidth } from '../lib/useIsMobile';
import {
  Avatar,
  EmptyState,
  Facts,
  PageHeader,
  SectionCard,
  StatusBadge,
} from './ui';

interface MemberFormValues {
  name: string;
  phoneNumber: string;
  isActive: boolean;
  createdDate?: dayjs.Dayjs;
}

interface MembersSectionProps {
  initialMembers: MemberWithSummary[];
  initialError?: string;
}

export function MembersSection({ initialMembers, initialError }: MembersSectionProps) {
  const [members, setMembers] = useState<MemberWithSummary[]>(initialMembers);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<boolean | undefined>();
  const [loading, setLoading] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<MemberWithSummary | null>(null);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [bills, setBills] = useState<BillRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [addForm] = Form.useForm<MemberFormValues>();
  const [editForm] = Form.useForm<MemberFormValues>();
  const drawerWidth = usePanelWidth(640);

  const fetchMembers = useCallback(async (query = search) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set('search', query.trim());
      const res = await fetch(`/api/badminton/members?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setMembers(data.members);
      } else {
        message.error(data.error || 'Gagal memuat daftar member');
      }
    } catch {
      message.error('Gagal memuat daftar member');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    if (initialError) {
      message.error(initialError);
    }
  }, [initialError]);

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      if (statusFilter !== undefined && m.isActive !== statusFilter) return false;
      if (!q) return true;
      return m.name.toLowerCase().includes(q) || m.phoneNumber.toLowerCase().includes(q);
    });
  }, [members, search, statusFilter]);

  const openDetail = async (member: MemberWithSummary) => {
    setSelectedMember(member);
    setDetailOpen(true);
    setDetailLoading(true);
    try {
      const res = await fetch(`/api/badminton/members/${member.id}`);
      const data = await res.json();
      if (data.success) {
        setSelectedMember(data.member);
        setAttendance(data.attendance || []);
        setBills(data.bills || []);
        setPayments(data.payments || []);
      } else {
        message.error(data.error || 'Gagal memuat detail member');
      }
    } catch {
      message.error('Gagal memuat detail member');
    } finally {
      setDetailLoading(false);
    }
  };

  const openEdit = (member: MemberWithSummary) => {
    setSelectedMember(member);
    editForm.setFieldsValue({
      name: member.name,
      phoneNumber: member.phoneNumber,
      isActive: member.isActive,
    });
    setEditOpen(true);
  };

  const handleAdd = async (values: MemberFormValues) => {
    setSubmitting(true);
    try {
      const res = await fetch('/api/badminton/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name,
          phoneNumber: values.phoneNumber,
          isActive: values.isActive,
          createdDate: values.createdDate?.format('YYYY-MM-DD'),
        }),
      });
      const data = await res.json();
      if (data.success) {
        message.success('Member berhasil ditambahkan');
        setAddOpen(false);
        addForm.resetFields();
        await fetchMembers();
      } else {
        message.error(data.error || 'Gagal menambahkan member');
      }
    } catch {
      message.error('Gagal menambahkan member');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async (values: MemberFormValues) => {
    if (!selectedMember) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/badminton/members/${selectedMember.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name,
          phoneNumber: values.phoneNumber,
          isActive: values.isActive,
        }),
      });
      const data = await res.json();
      if (data.success) {
        message.success('Member berhasil diperbarui');
        setEditOpen(false);
        setSelectedMember(null);
        await fetchMembers();
      } else {
        message.error(data.error || 'Gagal memperbarui member');
      }
    } catch {
      message.error('Gagal memperbarui member');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivate = (member: MemberWithSummary) => {
    Modal.confirm({
      title: 'Nonaktifkan Member',
      rootClassName: 'bd-scope',
      content: `Yakin ingin menonaktifkan "${member.name}"? Member nonaktif tidak akan muncul saat memilih pemain permainan.`,
      okText: 'Nonaktifkan',
      okType: 'danger',
      cancelText: 'Batal',
      onOk: async () => {
        const res = await fetch(`/api/badminton/members/${member.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'deactivate' }),
        });
        const data = await res.json();
        if (data.success) {
          message.success('Member berhasil dinonaktifkan');
          await fetchMembers();
        } else {
          message.error(data.error || 'Gagal menonaktifkan member');
        }
      },
    });
  };

  const columns: ColumnsType<MemberWithSummary> = [
    {
      title: 'Nama',
      dataIndex: 'name',
      key: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name, 'id'),
      render: (_, record) => (
        <div className="bd-name-cell">
          <Avatar text={initials(record.name)} />
          <div className="min-w-0">
            <div className="bd-name">{record.name}</div>
            <div className="text-xs" style={{ color: 'var(--bd-muted)' }}>
              {record.phoneNumber || '—'}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'isActive',
      key: 'isActive',
      width: 108,
      render: (active: boolean) => (
        <StatusBadge
          status={active ? 'ACTIVE' : 'CANCELLED'}
          label={active ? 'Aktif' : 'Nonaktif'}
        />
      ),
    },
    {
      title: 'Bergabung',
      dataIndex: 'createdDate',
      key: 'createdDate',
      render: (date: string) => <span className="bd-money">{formatDate(date)}</span>,
      responsive: ['lg'],
    },
    {
      title: 'Hadir',
      key: 'attendance',
      width: 88,
      align: 'right',
      render: (_, record) => <span className="bd-money">{record.summary.attendanceCount}</span>,
      sorter: (a, b) => a.summary.attendanceCount - b.summary.attendanceCount,
    },
    {
      title: 'Total Tagihan',
      key: 'totalBills',
      align: 'right',
      render: (_, record) => (
        <span className="bd-money">{formatCurrency(record.summary.totalBills)}</span>
      ),
      sorter: (a, b) => a.summary.totalBills - b.summary.totalBills,
      responsive: ['md'],
    },
    {
      title: 'Sudah Bayar',
      key: 'totalPayments',
      align: 'right',
      render: (_, record) => (
        <span className="bd-money">{formatCurrency(record.summary.totalPayments)}</span>
      ),
      sorter: (a, b) => a.summary.totalPayments - b.summary.totalPayments,
      responsive: ['md'],
    },
    {
      title: 'Sisa',
      key: 'outstanding',
      align: 'right',
      render: (_, record) => (
        <span
          className="bd-money"
          style={{
            color:
              record.summary.outstandingAmount > 0 ? 'var(--bd-danger)' : 'var(--bd-muted)',
          }}
        >
          {formatCurrency(record.summary.outstandingAmount)}
        </span>
      ),
      sorter: (a, b) => a.summary.outstandingAmount - b.summary.outstandingAmount,
    },
    {
      title: '',
      key: 'actions',
      width: 56,
      align: 'right',
      render: (_, record) => (
        <Dropdown
          trigger={['click']}
          menu={{
            items: [
              { key: 'detail', label: 'Lihat Detail', icon: <EyeOutlined /> },
              { key: 'edit', label: 'Edit', icon: <EditOutlined /> },
              ...(record.isActive
                ? [
                    { type: 'divider' as const },
                    {
                      key: 'deactivate',
                      label: 'Nonaktifkan',
                      icon: <StopOutlined />,
                      danger: true,
                    },
                  ]
                : []),
            ],
            onClick: ({ key }) => {
              if (key === 'detail') openDetail(record);
              if (key === 'edit') openEdit(record);
              if (key === 'deactivate') handleDeactivate(record);
            },
          }}
        >
          <Button type="text" size="small" aria-label={`Aksi untuk ${record.name}`}>
            <DownOutlined />
          </Button>
        </Dropdown>
      ),
    },
  ];

  const renderMobileCard = (record: MemberWithSummary) => (
    <>
      <div className="bd-mcard-top">
        <Avatar text={initials(record.name)} />
        <div className="min-w-0 flex-1">
          <div className="bd-mcard-title">{record.name}</div>
          <div className="bd-mcard-sub">{record.phoneNumber || 'Tanpa nomor HP'}</div>
        </div>
        <StatusBadge
          status={record.isActive ? 'ACTIVE' : 'CANCELLED'}
          label={record.isActive ? 'Aktif' : 'Nonaktif'}
        />
      </div>

      <div className="bd-mcard-grid">
        <div>
          <div className="bd-mcard-label">Bergabung</div>
          <div className="bd-mcard-value bd-money">{formatDate(record.createdDate)}</div>
        </div>
        <div>
          <div className="bd-mcard-label">Kehadiran</div>
          <div className="bd-mcard-value">{record.summary.attendanceCount} kali</div>
        </div>
        <div>
          <div className="bd-mcard-label">Total Tagihan</div>
          <div className="bd-mcard-value bd-money">{formatCurrency(record.summary.totalBills)}</div>
        </div>
        <div>
          <div className="bd-mcard-label">Total Bayar</div>
          <div className="bd-mcard-value bd-money">
            {formatCurrency(record.summary.totalPayments)}
          </div>
        </div>
      </div>

      {record.summary.outstandingAmount > 0 && (
        <div className="mt-2 flex items-center justify-between text-sm">
          <span style={{ color: 'var(--bd-muted)' }}>Sisa tagihan</span>
          <span className="bd-money" style={{ color: 'var(--bd-danger)', fontWeight: 600 }}>
            {formatCurrency(record.summary.outstandingAmount)}
          </span>
        </div>
      )}

      <div className="bd-mcard-actions">
        <Button type="primary" onClick={() => openDetail(record)}>
          Detail Member
        </Button>
        <Button onClick={() => openEdit(record)}>Edit</Button>
        <Dropdown
          trigger={['click']}
          menu={{
            items: [
              { key: 'detail', label: 'Lihat Detail', icon: <EyeOutlined /> },
              { key: 'edit', label: 'Edit', icon: <EditOutlined /> },
              ...(record.isActive
                ? [
                    { type: 'divider' as const },
                    {
                      key: 'deactivate',
                      label: 'Nonaktifkan',
                      icon: <StopOutlined />,
                      danger: true,
                    },
                  ]
                : []),
            ],
            onClick: ({ key }) => {
              if (key === 'detail') openDetail(record);
              if (key === 'edit') openEdit(record);
              if (key === 'deactivate') handleDeactivate(record);
            },
          }}
        >
          <Button aria-label={`Aksi lainnya untuk ${record.name}`}>
            <DownOutlined />
          </Button>
        </Dropdown>
      </div>
    </>
  );

  return (
    <>
      <PageHeader
        title="Master Member"
        description={`${members.filter((m) => m.isActive).length} member aktif dari ${members.length} terdaftar.`}
        actions={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setAddOpen(true)}>
            Tambah Member
          </Button>
        }
      />

      <div className="bd-toolbar mb-4">
        <Input.Search
          className="badminton-search"
          placeholder="Cari nama atau nomor HP..."
          allowClear
          size="large"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onSearch={() => fetchMembers()}
        />
        <Select
          allowClear
          size="large"
          placeholder="Semua status"
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: true, label: 'Aktif' },
            { value: false, label: 'Nonaktif' },
          ]}
        />
        <Button onClick={() => fetchMembers()} loading={loading}>
          Refresh
        </Button>
      </div>

      <SectionCard>
        <ResponsiveTable
          rowKey="id"
          columns={columns}
          dataSource={filteredMembers}
          loading={loading}
          pagination={{ pageSize: 10, showSizeChanger: false }}
          mobileTitleColumnKey="name"
          renderMobileCard={renderMobileCard}
        />
      </SectionCard>

      <Modal
        title="Tambah Member"
        open={addOpen}
        onCancel={() => {
          setAddOpen(false);
          addForm.resetFields();
        }}
        footer={null}
        destroyOnHidden
      >
        <Form
          form={addForm}
          layout="vertical"
          initialValues={{ isActive: true, createdDate: dayjs() }}
          onFinish={handleAdd}
        >
          <Form.Item
            name="name"
            label="Nama"
            rules={[{ required: true, message: 'Nama wajib diisi' }]}
          >
            <Input placeholder="Contoh: Budi Santoso" />
          </Form.Item>
          <Form.Item
            name="phoneNumber"
            label="Nomor HP"
            rules={[{ required: true, message: 'Nomor HP wajib diisi' }]}
          >
            <Input placeholder="Contoh: 08123456789" />
          </Form.Item>
          <Form.Item name="createdDate" label="Tanggal Bergabung">
            <DatePicker style={{ width: '100%' }} format="DD MMM YYYY" />
          </Form.Item>
          <Form.Item name="isActive" label="Status Aktif" valuePropName="checked">
            <Switch checkedChildren="Aktif" unCheckedChildren="Nonaktif" />
          </Form.Item>
          <Form.Item>
            <div className="flex gap-2 justify-end">
              <Button onClick={() => setAddOpen(false)}>Batal</Button>
              <Button type="primary" htmlType="submit" loading={submitting}>
                Simpan Member
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Edit Member"
        open={editOpen}
        onCancel={() => {
          setEditOpen(false);
          setSelectedMember(null);
        }}
        footer={null}
        destroyOnHidden
      >
        <Form form={editForm} layout="vertical" onFinish={handleEdit}>
          <Form.Item
            name="name"
            label="Nama"
            rules={[{ required: true, message: 'Nama wajib diisi' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="phoneNumber"
            label="Nomor HP"
            rules={[{ required: true, message: 'Nomor HP wajib diisi' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="isActive" label="Status Aktif" valuePropName="checked">
            <Switch checkedChildren="Aktif" unCheckedChildren="Nonaktif" />
          </Form.Item>
          <Form.Item>
            <div className="flex gap-2 justify-end">
              <Button onClick={() => setEditOpen(false)}>Batal</Button>
              <Button type="primary" htmlType="submit" loading={submitting}>
                Simpan Perubahan
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>

      <Drawer
        title="Detail Member"
        open={detailOpen}
        onClose={() => {
          setDetailOpen(false);
          setSelectedMember(null);
        }}
        size={drawerWidth}
        loading={detailLoading}
      >
        {selectedMember && (
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-3">
              <span className="bd-avatar" style={{ width: 46, height: 46, fontSize: 15 }}>
                {initials(selectedMember.name)}
              </span>
              <div className="min-w-0">
                <div className="bd-section-title truncate">{selectedMember.name}</div>
                <div className="bd-section-sub">{selectedMember.phoneNumber || '—'}</div>
              </div>
              <div className="ml-auto">
                <StatusBadge
                  status={selectedMember.isActive ? 'ACTIVE' : 'CANCELLED'}
                  label={selectedMember.isActive ? 'Aktif' : 'Nonaktif'}
                />
              </div>
            </div>

            <div className="bd-kpi-grid">
              <div className="bd-kpi">
                <div className="bd-kpi-note">Total Tagihan</div>
                <div className="bd-money" style={{ fontSize: 17, marginTop: 4 }}>
                  {formatCurrency(selectedMember.summary.totalBills)}
                </div>
              </div>
              <div className="bd-kpi">
                <div className="bd-kpi-note">Sudah Dibayar</div>
                <div
                  className="bd-money"
                  style={{ fontSize: 17, marginTop: 4, color: 'var(--bd-success)' }}
                >
                  {formatCurrency(selectedMember.summary.totalPayments)}
                </div>
              </div>
              <div className="bd-kpi">
                <div className="bd-kpi-note">Sisa Tagihan</div>
                <div
                  className="bd-money"
                  style={{ fontSize: 17, marginTop: 4, color: 'var(--bd-danger)' }}
                >
                  {formatCurrency(selectedMember.summary.outstandingAmount)}
                </div>
              </div>
            </div>

            <Facts
              items={[
                { label: 'Nama', value: selectedMember.name },
                { label: 'Nomor HP', value: selectedMember.phoneNumber || '—' },
                { label: 'Tanggal Bergabung', value: formatDate(selectedMember.createdDate) },
                { label: 'Kehadiran', value: `${selectedMember.summary.attendanceCount} permainan` },
              ]}
            />

            <div>
              <div className="bd-section-title mb-2">Riwayat Kehadiran ({attendance.length})</div>
              {attendance.length === 0 ? (
                <EmptyState icon={<UserOutlined />}>Belum ada riwayat kehadiran.</EmptyState>
              ) : (
                <div className="badminton-table-scroll">
                  <Table
                    rowKey="gameId"
                    size="small"
                    pagination={false}
                    dataSource={attendance}
                    scroll={{ x: 'max-content' }}
                    columns={[
                      {
                        title: 'Tanggal',
                        dataIndex: 'gameDate',
                        render: (v) => <span className="bd-money">{formatDate(v)}</span>,
                      },
                      { title: 'Lokasi', dataIndex: 'location', render: (v) => v || '-' },
                    ]}
                  />
                </div>
              )}
            </div>

            <div>
              <div className="bd-section-title mb-2">Riwayat Tagihan ({bills.length})</div>
              {bills.length === 0 ? (
                <EmptyState icon={<InboxOutlined />}>Belum ada tagihan.</EmptyState>
              ) : (
                <div className="badminton-table-scroll">
                  <Table
                    rowKey="id"
                    size="small"
                    pagination={false}
                    dataSource={bills}
                    scroll={{ x: 'max-content' }}
                    columns={[
                      {
                        title: 'Tanggal',
                        dataIndex: 'createdDate',
                        render: (v) => <span className="bd-money">{formatDate(v)}</span>,
                      },
                      {
                        title: 'Nominal',
                        dataIndex: 'billAmount',
                        align: 'right',
                        render: (v: number) => <span className="bd-money">{formatCurrency(v)}</span>,
                      },
                      {
                        title: 'Status',
                        dataIndex: 'paymentStatus',
                        render: (s: string) => <StatusBadge status={s} />,
                      },
                    ]}
                  />
                </div>
              )}
            </div>

            <div>
              <div className="bd-section-title mb-2">Riwayat Pembayaran ({payments.length})</div>
              {payments.length === 0 ? (
                <EmptyState icon={<InboxOutlined />}>Belum ada pembayaran.</EmptyState>
              ) : (
                <div className="badminton-table-scroll">
                  <Table
                    rowKey="id"
                    size="small"
                    pagination={false}
                    dataSource={payments}
                    scroll={{ x: 'max-content' }}
                    columns={[
                      {
                        title: 'Tanggal',
                        dataIndex: 'paymentDate',
                        render: (v) => <span className="bd-money">{formatDate(v)}</span>,
                      },
                      {
                        title: 'Nominal',
                        dataIndex: 'amount',
                        align: 'right',
                        render: (v: number) => <span className="bd-money">{formatCurrency(v)}</span>,
                      },
                      { title: 'Metode', dataIndex: 'paymentMethod' },
                      { title: 'Catatan', dataIndex: 'note', render: (v) => v || '-' },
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
