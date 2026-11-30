'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Button,
  DatePicker,
  Drawer,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Space,
  Table,
  Typography,
  message,
} from 'antd';
import {
  CalendarOutlined,
  FileTextOutlined,
  PlusOutlined,
  TrophyOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import type {
  GameWithDetails,
  GameBillPreview,
  Member,
  SystemConfiguration,
} from '../lib/types';
import { formatCurrency, formatDateTime, initials } from '../lib/formatUtils';
import { ResponsiveTable } from './ResponsiveTable';
import { usePanelWidth } from '../lib/useIsMobile';
import {
  Avatar,
  Badge,
  EmptyState,
  Facts,
  PageHeader,
  SectionCard,
  StatusBadge,
} from './ui';

const { Text } = Typography;

interface CreateGameFormValues {
  gameDate: dayjs.Dayjs;
  location?: string;
  player1: string;
  player2: string;
  player3: string;
  player4: string;
}

interface GamesSectionProps {
  initialGames: GameWithDetails[];
  activeMembers: Member[];
  config: SystemConfiguration;
  initialError?: string;
  onBillsGenerated?: () => void;
}

export function GamesSection({
  initialGames,
  activeMembers,
  config,
  initialError,
  onBillsGenerated,
}: GamesSectionProps) {
  const [games, setGames] = useState<GameWithDetails[]>(initialGames);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string | undefined>();
  const [createOpen, setCreateOpen] = useState(false);
  const [settleOpen, setSettleOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedGame, setSelectedGame] = useState<GameWithDetails | null>(null);
  const [preview, setPreview] = useState<GameBillPreview | null>(null);
  const [shuttlecockUsed, setShuttlecockUsed] = useState<number>(1);
  const [submitting, setSubmitting] = useState(false);
  const [createForm] = Form.useForm<CreateGameFormValues>();
  const drawerWidth = usePanelWidth(560);
  const modalWidth = 'min(560px, calc(100vw - 32px))';

  const memberOptions = useMemo(
    () =>
      activeMembers.map((m) => ({
        value: m.id,
        label: m.name,
      })),
    [activeMembers]
  );

  const fetchGames = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/badminton/games');
      const data = await res.json();
      if (data.success) {
        setGames(data.games);
      } else {
        message.error(data.error || 'Gagal memuat daftar permainan');
      }
    } catch {
      message.error('Gagal memuat daftar permainan');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialError) {
      message.error(initialError);
    }
  }, [initialError]);

  const readyForBilling = useMemo(
    () =>
      games.filter(
        (g) =>
          g.status === 'ACTIVE' &&
          !g.billsGenerated &&
          g.players.length === 4 &&
          g.settlement
      ),
    [games]
  );

  const filteredGames = useMemo(() => {
    if (!statusFilter) return games;
    return games.filter((g) => g.status === statusFilter);
  }, [games, statusFilter]);

  const fetchPreview = useCallback(async (count: number, game: GameWithDetails) => {
    try {
      const res = await fetch(
        `/api/badminton/games/${game.id}?shuttlecockUsed=${count}`
      );
      const data = await res.json();
      if (data.success && data.preview) {
        setPreview(data.preview);
      }
    } catch {
      message.error('Gagal memuat preview tagihan');
    }
  }, []);

  const openSettle = (game: GameWithDetails) => {
    setSelectedGame(game);
    const initialCount = game.settlement?.shuttlecockUsed || 1;
    setShuttlecockUsed(initialCount);
    fetchPreview(initialCount, game);
    setSettleOpen(true);
  };

  const openDetail = (game: GameWithDetails) => {
    setSelectedGame(game);
    setDetailOpen(true);
  };

  const handleCreate = async (values: CreateGameFormValues) => {
    const playerIds = [values.player1, values.player2, values.player3, values.player4];
    const unique = new Set(playerIds);
    if (unique.size !== 4) {
      message.error('Keempat pemain harus berbeda');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/badminton/games', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameDate: values.gameDate.toISOString(),
          location: values.location?.trim(),
          playerIds,
        }),
      });
      const data = await res.json();
      if (data.success) {
        message.success('Permainan berhasil dibuat');
        setCreateOpen(false);
        createForm.resetFields();
        await fetchGames();
      } else {
        message.error(data.error || 'Gagal membuat permainan');
      }
    } catch {
      message.error('Gagal membuat permainan');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSettle = async () => {
    if (!selectedGame) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/badminton/games/${selectedGame.id}/settle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shuttlecockUsed }),
      });
      const data = await res.json();
      if (data.success) {
        message.success('Permainan berhasil diselesaikan');
        setPreview(data.preview);
        setSelectedGame(data.game);
        await fetchGames();
      } else {
        message.error(data.error || 'Gagal menyelesaikan permainan');
      }
    } catch {
      message.error('Gagal menyelesaikan permainan');
    } finally {
      setSubmitting(false);
    }
  };

  const handleBatchGenerate = () => {
    Modal.confirm({
      title: 'Generate Tagihan Semua',
      rootClassName: 'bd-scope',
      content: (
        <div>
          <p>
            Generate tagihan untuk <strong>{readyForBilling.length}</strong> permainan yang
            sudah diselesaikan.
          </p>
          <p>Biaya hadir hanya sekali per member per hari.</p>
        </div>
      ),
      okText: 'Generate Tagihan',
      cancelText: 'Batal',
      onOk: async () => {
        const res = await fetch('/api/badminton/bills/generate', { method: 'POST' });
        const data = await res.json();
        if (data.success) {
          message.success(
            `${data.billsCreated} tagihan dibuat dari ${data.gamesProcessed} permainan`
          );
          await fetchGames();
          onBillsGenerated?.();
        } else {
          message.error(data.error || 'Gagal generate tagihan');
        }
      },
    });
  };

  const columns: ColumnsType<GameWithDetails> = [
    {
      title: 'Tanggal Main',
      dataIndex: 'gameDate',
      key: 'gameDate',
      render: (v: string, record) => (
        <div>
          <div className="bd-name">{formatDateTime(v)}</div>
          <div className="text-xs" style={{ color: 'var(--bd-muted)' }}>
            {record.location || 'Tanpa lokasi'}
          </div>
        </div>
      ),
      sorter: (a, b) => a.gameDate.localeCompare(b.gameDate),
      defaultSortOrder: 'descend',
    },
    {
      title: 'Pemain',
      key: 'players',
      render: (_, record) => (
        <div className="flex items-center" style={{ marginLeft: -6 }}>
          {record.players.map((p) => (
            <span
              key={p.id}
              title={p.memberName}
              className="bd-avatar"
              style={{ marginLeft: -6, width: 26, height: 26, fontSize: 10 }}
            >
              {initials(p.memberName)}
            </span>
          ))}
          <span className="ml-2 text-xs" style={{ color: 'var(--bd-muted)' }}>
            {record.players.map((p) => p.memberName.split(' ')[0]).join(', ')}
          </span>
        </div>
      ),
      responsive: ['md'],
    },
    {
      title: 'Shuttlecock',
      key: 'shuttlecock',
      align: 'right',
      render: (_, record) => (
        <span className="bd-money">
          {record.settlement ? `${record.settlement.shuttlecockUsed} pcs` : '—'}
        </span>
      ),
      responsive: ['lg'],
    },
    {
      title: 'Tagihan',
      key: 'bill',
      align: 'right',
      render: (_, record) =>
        record.settlement ? (
          <span className="bd-money">{formatCurrency(record.settlement.totalBillAmount)}</span>
        ) : (
          <span className="bd-money">—</span>
        ),
      responsive: ['lg'],
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 116,
      render: (status: string, record) => (
        <div className="flex flex-col gap-1 items-start">
          <StatusBadge status={status} />
          {record.billsGenerated && (
            <span className="text-xs" style={{ color: 'var(--bd-muted)' }}>
              Tagihan dibuat
            </span>
          )}
        </div>
      ),
      filters: [
        { text: 'Aktif', value: 'ACTIVE' },
        { text: 'Selesai', value: 'FINISHED' },
      ],
      onFilter: (value, record) => record.status === value,
    },
    {
      title: '',
      key: 'actions',
      width: 120,
      align: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button type="link" size="small" onClick={() => openDetail(record)}>
            Detail
          </Button>
          {record.status === 'ACTIVE' && !record.billsGenerated && (
            <Button type="link" size="small" onClick={() => openSettle(record)}>
              {record.settlement ? 'Edit' : 'Selesaikan'}
            </Button>
          )}
        </Space>
      ),
    },
  ];

  const renderMobileCard = (record: GameWithDetails) => (
    <>
      <div className="bd-mcard-top">
        <div className="min-w-0 flex-1">
          <div className="bd-mcard-title">{formatDateTime(record.gameDate)}</div>
          <div className="bd-mcard-sub">{record.location || 'Tanpa lokasi'}</div>
        </div>
        <StatusBadge status={record.status} />
      </div>

      <div className="mt-3 flex items-center gap-2">
        {record.players.map((p) => (
          <span key={p.id} className="bd-avatar" title={p.memberName}>
            {initials(p.memberName)}
          </span>
        ))}
        <span className="text-xs" style={{ color: 'var(--bd-muted)' }}>
          {record.players.map((p) => p.memberName.split(' ')[0]).join(', ')}
        </span>
      </div>

      <div className="bd-mcard-grid">
        <div>
          <div className="bd-mcard-label">Shuttlecock</div>
          <div className="bd-mcard-value bd-money">
            {record.settlement ? `${record.settlement.shuttlecockUsed} pcs` : '—'}
          </div>
        </div>
        <div>
          <div className="bd-mcard-label">Tagihan / member</div>
          <div className="bd-mcard-value bd-money">
            {record.settlement ? formatCurrency(record.settlement.totalBillAmount) : '—'}
          </div>
        </div>
      </div>

      {record.billsGenerated && (
        <div className="mt-2">
          <Badge tone="success">Tagihan dibuat</Badge>
        </div>
      )}

      <div className="bd-mcard-actions">
        <Button type="primary" onClick={() => openDetail(record)}>
          Detail Permainan
        </Button>
        {record.status === 'ACTIVE' && !record.billsGenerated && (
          <Button onClick={() => openSettle(record)}>
            {record.settlement ? 'Edit Settlement' : 'Selesaikan'}
          </Button>
        )}
      </div>
    </>
  );

  const canCreate = activeMembers.length >= 4;

  return (
    <>
      <PageHeader
        title="Permainan"
        description={`${games.filter((g) => g.status === 'ACTIVE').length} permainan aktif · ${games.filter((g) => g.status === 'FINISHED').length} selesai.`}
        actions={
          <>
            {readyForBilling.length > 0 && (
              <Button icon={<FileTextOutlined />} onClick={handleBatchGenerate}>
                Generate Tagihan ({readyForBilling.length})
              </Button>
            )}
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setCreateOpen(true)}
              disabled={!canCreate}
            >
              Buat Permainan
            </Button>
          </>
        }
      />

      <SectionCard>
        {!canCreate && (
          <Text type="warning" style={{ display: 'block', marginBottom: 16 }}>
            Minimal 4 member aktif diperlukan untuk membuat permainan.
          </Text>
        )}

        <div className="bd-toolbar mb-4">
          <Select
            allowClear
            placeholder="Semua status"
            value={statusFilter}
            onChange={setStatusFilter}
            style={{ width: 170 }}
            options={[
              { value: 'ACTIVE', label: 'Aktif' },
              { value: 'FINISHED', label: 'Selesai' },
            ]}
          />
          <Button onClick={fetchGames} loading={loading}>
            Refresh
          </Button>
          <span className="ml-auto text-xs" style={{ color: 'var(--bd-muted)' }}>
            Biaya hadir {formatCurrency(config.attendanceFee)} · shuttlecock{' '}
            {formatCurrency(config.defaultShuttlecockPrice)}
          </span>
        </div>

        <ResponsiveTable
          rowKey="id"
          columns={columns}
          dataSource={filteredGames}
          loading={loading}
          pagination={{ pageSize: 10, showSizeChanger: false }}
          mobileTitleColumnKey="gameDate"
          renderMobileCard={renderMobileCard}
        />
      </SectionCard>

      <Modal
        title="Buat Permainan Baru"
        open={createOpen}
        onCancel={() => {
          setCreateOpen(false);
          createForm.resetFields();
        }}
        footer={null}
        destroyOnHidden
        width={modalWidth}
        styles={{ body: { maxHeight: '70vh', overflowY: 'auto' } }}
      >
        <Form
          form={createForm}
          layout="vertical"
          onFinish={handleCreate}
          initialValues={{ gameDate: dayjs() }}
        >
          <div className="bd-form-grid">
            <Form.Item
              name="gameDate"
              label="Tanggal Main"
              rules={[{ required: true, message: 'Tanggal main wajib diisi' }]}
            >
              <DatePicker suffixIcon={<CalendarOutlined />} style={{ width: '100%' }} format="DD MMM YYYY HH:mm" showTime />
            </Form.Item>
            <Form.Item name="location" label="Lokasi (opsional)">
              <Input placeholder="Contoh: Gor ABC" />
            </Form.Item>
          </div>

          <div className="bd-section-title mt-2 mb-3">Pemain (4 orang · double)</div>
          <div className="bd-form-grid">
            {(['player1', 'player2', 'player3', 'player4'] as const).map((field, i) => (
              <Form.Item
                key={field}
                name={field}
                label={`Pemain ${i + 1}`}
                rules={[{ required: true, message: 'Pemain wajib dipilih' }]}
              >
                <Select
                  placeholder="Pilih member"
                  options={memberOptions}
                  showSearch
                  optionFilterProp="label"
                />
              </Form.Item>
            ))}
          </div>

          <div className="flex gap-2 justify-end flex-wrap mt-5">
            <Button className="bd-form-submit" onClick={() => setCreateOpen(false)}>Batal</Button>
            <Button className="bd-form-submit" type="primary" htmlType="submit" loading={submitting}>
              Simpan Permainan
            </Button>
          </div>
        </Form>
      </Modal>

      <Modal
        title="Selesaikan Permainan"
        open={settleOpen}
        onCancel={() => {
          setSettleOpen(false);
          setSelectedGame(null);
          setPreview(null);
        }}
        footer={null}
        destroyOnHidden
        width={modalWidth}
        styles={{ body: { maxHeight: '70vh', overflowY: 'auto' } }}
      >
        {selectedGame && (
          <div className="flex flex-col gap-4">
            <Facts
              items={[
                { label: 'Tanggal', value: formatDateTime(selectedGame.gameDate) },
                {
                  label: 'Pemain',
                  value: selectedGame.players.map((p) => p.memberName).join(', '),
                },
              ]}
            />

            <div>
              <label className="bd-section-title" htmlFor="shuttlecock-used">
                Jumlah Shuttlecock Terpakai
              </label>
              <InputNumber
                id="shuttlecock-used"
                min={1}
                step={1}
                value={shuttlecockUsed}
                onChange={(v) => {
                  const count = v || 1;
                  setShuttlecockUsed(count);
                  if (selectedGame) fetchPreview(count, selectedGame);
                }}
                style={{ width: '100%', marginTop: 8 }}
              />
            </div>

            {preview && (
              <div className="bd-total-block">
                <div className="bd-total-row">
                  <span>
                    {preview.shuttlecockUsed} × {formatCurrency(preview.shuttlecockPrice)}
                  </span>
                  <span className="bd-money">{formatCurrency(preview.totalShuttlecockCost)}</span>
                </div>
                <div className="bd-total-row">
                  <span>Shuttlecock per orang</span>
                  <span className="bd-money">{formatCurrency(preview.shuttlecockPerPerson)}</span>
                </div>
                <div className="bd-total-row">
                  <span>Biaya hadir (sekali per hari)</span>
                  <span className="bd-money">{formatCurrency(preview.attendanceFee)}</span>
                </div>
                <div className="bd-total-row" data-emphasis="true">
                  <span>Tagihan per member</span>
                  <span className="bd-money">{formatCurrency(preview.billAmountPerMember)}</span>
                </div>
              </div>
            )}

            {preview && (
              <div className="badminton-table-scroll">
                <Table
                  size="small"
                  pagination={false}
                  rowKey="memberId"
                  dataSource={preview.players}
                  scroll={{ x: 'max-content' }}
                  columns={[
                    { title: 'Member', dataIndex: 'memberName' },
                    {
                      title: 'Hadir',
                      dataIndex: 'attendanceFeeAmount',
                      align: 'right',
                      render: (v: number) =>
                        v > 0 ? (
                          <span className="bd-money">{formatCurrency(v)}</span>
                        ) : (
                          <Text type="secondary">—</Text>
                        ),
                    },
                    {
                      title: 'Shuttlecock',
                      dataIndex: 'shuttlecockFeeAmount',
                      align: 'right',
                      render: (v: number) => <span className="bd-money">{formatCurrency(v)}</span>,
                    },
                    {
                      title: 'Tagihan',
                      dataIndex: 'billAmount',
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

            <div className="flex gap-2 justify-end flex-wrap">
              <Button onClick={() => setSettleOpen(false)}>Tutup</Button>
              <Button type="primary" onClick={handleSettle} loading={submitting}>
                Simpan Settlement
              </Button>
            </div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              Setelah semua permainan diselesaikan, gunakan tombol &quot;Generate Tagihan&quot; di
              halaman permainan untuk membuat tagihan sekaligus.
            </Text>
          </div>
        )}
      </Modal>

      <Drawer
        title="Detail Permainan"
        open={detailOpen}
        onClose={() => {
          setDetailOpen(false);
          setSelectedGame(null);
        }}
        size={drawerWidth}
      >
        {selectedGame && (
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-3">
              <span className="bd-avatar" style={{ width: 42, height: 42 }}>
                <TrophyOutlined />
              </span>
              <div className="min-w-0">
                <div className="bd-section-title">{formatDateTime(selectedGame.gameDate)}</div>
                <div className="bd-section-sub">{selectedGame.location || 'Tanpa lokasi'}</div>
              </div>
              <div className="ml-auto flex flex-col items-end gap-1">
                <StatusBadge status={selectedGame.status} />
                <Badge tone={selectedGame.billsGenerated ? 'success' : 'neutral'}>
                  {selectedGame.billsGenerated ? 'Tagihan dibuat' : 'Belum ditagih'}
                </Badge>
              </div>
            </div>

            <div>
              <div className="bd-section-title mb-2">Peserta</div>
              <div className="flex flex-col gap-2">
                {selectedGame.players.map((p) => (
                  <div className="flex items-center gap-2" key={p.id}>
                    <Avatar text={initials(p.memberName)} />
                    <span className="text-sm">{p.memberName}</span>
                  </div>
                ))}
                {selectedGame.players.length === 0 && (
                  <EmptyState icon={<TrophyOutlined />}>Belum ada peserta.</EmptyState>
                )}
              </div>
            </div>

            <div>
              <div className="bd-section-title mb-2">Kehadiran &amp; Settlement</div>
              {selectedGame.settlement ? (
                <Facts
                  items={[
                    {
                      label: 'Shuttlecock terpakai',
                      value: `${selectedGame.settlement.shuttlecockUsed} pcs`,
                    },
                    {
                      label: 'Harga shuttlecock',
                      value: formatCurrency(selectedGame.settlement.shuttlecockPrice),
                    },
                    {
                      label: 'Shuttlecock / orang',
                      value: formatCurrency(selectedGame.settlement.shuttlecockPerPerson),
                    },
                    {
                      label: 'Biaya hadir',
                      value: formatCurrency(selectedGame.settlement.attendanceFee),
                    },
                  ]}
                />
              ) : (
                <EmptyState icon={<TrophyOutlined />}>
                  Permainan belum diselesaikan.
                </EmptyState>
              )}
            </div>

            {selectedGame.settlement && (
              <div className="bd-total-block">
                <div className="bd-total-row" data-emphasis="true">
                  <span>Total tagihan / member</span>
                  <span className="bd-money">
                    {formatCurrency(selectedGame.settlement.totalBillAmount)}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </Drawer>
    </>
  );
}
