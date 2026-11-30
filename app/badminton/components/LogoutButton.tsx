'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from 'antd';
import { LogoutOutlined } from '@ant-design/icons';

export function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  return (
    <Button
      type="text"
      size="small"
      icon={<LogoutOutlined />}
      loading={busy}
      className="whitespace-nowrap"
      onClick={async () => {
        setBusy(true);
        await fetch('/api/badminton/auth/login', { method: 'DELETE' });
        router.refresh();
        setBusy(false);
      }}
    >
      Keluar
    </Button>
  );
}
