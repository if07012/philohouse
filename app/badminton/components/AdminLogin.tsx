'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Form, Input, Alert } from 'antd';
import { LockOutlined, UserOutlined } from '@ant-design/icons';

interface LoginValues {
  username: string;
  password: string;
}

/** Static login screen shown by the server component when the session cookie is missing. */
export function AdminLogin() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (values: LoginValues) => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/badminton/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        // Login can return 200 while the browser drops the cookie (e.g. a Secure
        // cookie over plain http). Confirm the session actually stuck before refreshing.
        const check = await fetch('/api/badminton/auth/status', { cache: 'no-store' }).then(
          (r) => r.json()
        );
        if (check.authenticated) {
          router.refresh();
        } else {
          setError(
            check.cookiePresent
              ? 'Sesi tidak valid di server ini. Pastikan BADMINTON_SESSION_SECRET sama di semua instance, lalu coba lagi.'
              : 'Cookie sesi tidak tersimpan oleh browser. Akses lewat HTTPS dan pastikan cookie tidak diblokir.'
          );
        }
      } else {
        setError(data.error || 'Gagal masuk');
      }
    } catch {
      setError('Gagal masuk');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bd-login">
      <section className="bd-card bd-login-card">
        <div className="bd-login-brand">
          <span className="bd-brand-mark" aria-hidden="true">
            PH
          </span>
          <div className="min-w-0">
            <div className="bd-brand-name">Philo House</div>
            <div className="bd-brand-sub">Badminton Club Finance</div>
          </div>
        </div>

        <h1 className="bd-page-title" style={{ marginTop: 20 }}>
          Masuk
        </h1>
        <p className="bd-page-sub">Halaman ini khusus pengurus. Masukkan kredensial untuk lanjut.</p>

        {error && (
          <Alert
            type="error"
            title={error}
            showIcon
            style={{ marginTop: 16 }}
          />
        )}

        <Form<LoginValues> layout="vertical" onFinish={submit} style={{ marginTop: 16 }}>
          <Form.Item
            name="username"
            label="Username"
            rules={[{ required: true, message: 'Username wajib diisi' }]}
          >
            <Input size="large" prefix={<UserOutlined />} autoComplete="username" />
          </Form.Item>
          <Form.Item
            name="password"
            label="Password"
            rules={[{ required: true, message: 'Password wajib diisi' }]}
          >
            <Input.Password size="large" prefix={<LockOutlined />} autoComplete="current-password" />
          </Form.Item>
          <Button
            className="bd-form-submit"
            type="primary"
            htmlType="submit"
            size="large"
            block
            loading={submitting}
          >
            Masuk
          </Button>
        </Form>
      </section>
    </div>
  );
}
