'use client';

import { useState, type ReactNode } from 'react';
import { Drawer } from 'antd';
import { CloseOutlined, MenuOutlined } from '@ant-design/icons';

export interface MobileNavItem {
  key: string;
  label: string;
  icon: ReactNode;
}

interface MobileNavProps {
  items: MobileNavItem[];
  active: string;
  onSelect: (key: string) => void;
}

/** Hamburger + slide-in drawer, mobile only. Desktop uses the rail. */
export function MobileNav({ items, active, onSelect }: MobileNavProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="bd-mobile-toggle"
        aria-label="Buka menu navigasi"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <MenuOutlined />
      </button>

      <Drawer
        placement="left"
        open={open}
        onClose={() => setOpen(false)}
        size={300}
        closable={false}
        styles={{ body: { padding: 16 } }}
      >
        <div className="bd-mnav-head">
          <span className="bd-brand-mark" aria-hidden="true">
            PH
          </span>
          <div className="min-w-0">
            <div className="bd-brand-name">Philo House</div>
            <div className="bd-brand-sub">Badminton Club Finance</div>
          </div>
          <button
            type="button"
            className="bd-mobile-toggle ml-auto"
            aria-label="Tutup menu"
            onClick={() => setOpen(false)}
            style={{ width: 36, height: 36, border: 'none', background: 'transparent' }}
          >
            <CloseOutlined />
          </button>
        </div>

        <nav className="bd-mnav" aria-label="Bagian badminton">
          {items.map((item) => (
            <button
              key={item.key}
              type="button"
              className="bd-mnav-btn"
              aria-current={active === item.key ? 'page' : undefined}
              onClick={() => {
                onSelect(item.key);
                setOpen(false);
              }}
            >
              <span aria-hidden="true">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </Drawer>
    </>
  );
}
