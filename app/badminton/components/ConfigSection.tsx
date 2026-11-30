'use client';

import { useEffect, useState } from 'react';
import { Button, Form, InputNumber, Typography, message } from 'antd';
import { ReloadOutlined, SaveOutlined } from '@ant-design/icons';
import type { SystemConfiguration } from '../lib/types';
import { formatCurrency, formatDateTime } from '../lib/formatUtils';
import { Facts, PageHeader, SectionCard } from './ui';

const { Text } = Typography;

interface ConfigFormValues {
  attendanceFee: number;
  defaultShuttlecockPrice: number;
}

interface ConfigSectionProps {
  initialConfig: SystemConfiguration;
  initialError?: string;
}

function currencyFormatter(value: number | string | undefined): string {
  if (value === undefined || value === '') return '';
  return `Rp ${Number(value).toLocaleString('id-ID')}`;
}

function currencyParser(value: string | undefined): number {
  if (!value) return 0;
  const parsed = value.replace(/Rp\s?|\./g, '').replace(/,/g, '');
  return Number(parsed) || 0;
}

export function ConfigSection({ initialConfig, initialError }: ConfigSectionProps) {
  const [config, setConfig] = useState<SystemConfiguration>(initialConfig);
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm<ConfigFormValues>();

  useEffect(() => {
    form.setFieldsValue({
      attendanceFee: config.attendanceFee,
      defaultShuttlecockPrice: config.defaultShuttlecockPrice,
    });
  }, [config, form]);

  useEffect(() => {
    if (initialError) {
      message.error(initialError);
    }
  }, [initialError]);

  const handleSave = async (values: ConfigFormValues) => {
    setSubmitting(true);
    try {
      const res = await fetch('/api/badminton/config', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          attendanceFee: values.attendanceFee,
          defaultShuttlecockPrice: values.defaultShuttlecockPrice,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setConfig(data.config);
        message.success('Konfigurasi berhasil disimpan');
      } else {
        message.error(data.error || 'Gagal menyimpan konfigurasi');
      }
    } catch {
      message.error('Gagal menyimpan konfigurasi');
    } finally {
      setSubmitting(false);
    }
  };

  const shuttlecockShare = Math.round((config.defaultShuttlecockPrice * 3) / 4);
  const exampleBill = config.attendanceFee + shuttlecockShare;

  return (
    <>
      <PageHeader
        title="Konfigurasi"
        description="Atur biaya kehadiran dan harga shuttlecock default yang dipakai saat generate tagihan."
      />

      <div className="bd-split-grid">
        <SectionCard title="Biaya Default">
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSave}
            initialValues={{
              attendanceFee: config.attendanceFee,
              defaultShuttlecockPrice: config.defaultShuttlecockPrice,
            }}
          >
            <Form.Item
              name="attendanceFee"
              label="Biaya Kehadiran"
              rules={[
                { required: true, message: 'Biaya kehadiran wajib diisi' },
                {
                  type: 'number',
                  min: 1,
                  message: 'Biaya kehadiran harus lebih dari 0',
                },
              ]}
              extra="Ditagihkan ke setiap pemain yang hadir main, sekali per hari"
            >
              <InputNumber
                style={{ width: '100%' }}
                min={1}
                step={1000}
                formatter={currencyFormatter}
                parser={currencyParser}
                placeholder="Contoh: Rp 25.000"
              />
            </Form.Item>

            <Form.Item
              name="defaultShuttlecockPrice"
              label="Harga Shuttlecock"
              rules={[
                { required: true, message: 'Harga shuttlecock wajib diisi' },
                {
                  type: 'number',
                  min: 1,
                  message: 'Harga shuttlecock harus lebih dari 0',
                },
              ]}
              extra="Harga per shuttlecock, dibagi rata ke 4 pemain"
            >
              <InputNumber
                style={{ width: '100%' }}
                min={1}
                step={1000}
                formatter={currencyFormatter}
                parser={currencyParser}
                placeholder="Contoh: Rp 18.000"
              />
            </Form.Item>

            <div className="flex gap-2 flex-wrap">
              <Button
                className="bd-form-submit"
                type="primary"
                htmlType="submit"
                loading={submitting}
                icon={<SaveOutlined />}
              >
                Simpan Konfigurasi
              </Button>
              <Button
                icon={<ReloadOutlined />}
                onClick={() =>
                  form.setFieldsValue({
                    attendanceFee: config.attendanceFee,
                    defaultShuttlecockPrice: config.defaultShuttlecockPrice,
                  })
                }
              >
                Reset
              </Button>
            </div>
          </Form>
        </SectionCard>

        <SectionCard
          title="Contoh Perhitungan"
          description="Simulasi tagihan untuk 3 shuttlecock terpakai"
        >
          <div className="bd-total-block">
            <div className="bd-total-row">
              <span>3 × {formatCurrency(config.defaultShuttlecockPrice)}</span>
              <span className="bd-money">
                {formatCurrency(config.defaultShuttlecockPrice * 3)}
              </span>
            </div>
            <div className="bd-total-row">
              <span>Shuttlecock per orang (÷ 4)</span>
              <span className="bd-money">{formatCurrency(shuttlecockShare)}</span>
            </div>
            <div className="bd-total-row">
              <span>Biaya hadir</span>
              <span className="bd-money">{formatCurrency(config.attendanceFee)}</span>
            </div>
            <div className="bd-total-row" data-emphasis="true">
              <span>Total tagihan per member</span>
              <span className="bd-money">{formatCurrency(exampleBill)}</span>
            </div>
          </div>

          <div className="mt-5">
            <Facts
              items={[
                {
                  label: 'Terakhir diperbarui',
                  value: config.updatedAt ? formatDateTime(config.updatedAt) : '—',
                },
              ]}
            />
          </div>

          {config.updatedAt && (
            <Text type="secondary" style={{ display: 'block', marginTop: 12, fontSize: 12 }}>
              Perubahan berlaku untuk permainan yang di-generate setelah penyimpanan.
            </Text>
          )}
        </SectionCard>
      </div>
    </>
  );
}
