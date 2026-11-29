'use client';

import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';

/* ---------- page header ---------- */
export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="bd-page-header flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="bd-page-title">{title}</h1>
        {description && <p className="bd-page-sub">{description}</p>}
      </div>
      {actions && <div className="bd-page-actions">{actions}</div>}
    </div>
  );
}

/* ---------- section card ---------- */
export function SectionCard({
  title,
  description,
  actions,
  children,
  className,
}: {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={className ? `bd-card ${className}` : 'bd-card'}>
      {(title || actions) && (
        <div className="bd-card-head">
          <div className="min-w-0">
            {title && <h2 className="bd-section-title">{title}</h2>}
            {description && <p className="bd-section-sub">{description}</p>}
          </div>
          {actions && <div className="bd-page-actions">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

/* ---------- status badge ---------- */
export type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

const STATUS_TONES: Record<string, { tone: Tone; label: string }> = {
  PAID: { tone: 'success', label: 'Lunas' },
  UNPAID: { tone: 'warning', label: 'Belum Bayar' },
  PARTIAL: { tone: 'info', label: 'Dibayar Sebagian' },
  CANCELLED: { tone: 'neutral', label: 'Dibatalkan' },
  ACTIVE: { tone: 'info', label: 'Aktif' },
  FINISHED: { tone: 'success', label: 'Selesai' },
};

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  const found = STATUS_TONES[status];
  return (
    <span className="bd-badge" data-tone={found?.tone ?? 'neutral'}>
      {label ?? found?.label ?? status}
    </span>
  );
}

export function Badge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span className="bd-badge" data-tone={tone}>
      {children}
    </span>
  );
}

/* ---------- avatar ---------- */
export function Avatar({ text }: { text: string }) {
  return <span className="bd-avatar">{text}</span>;
}

/* ---------- empty state ---------- */
export function EmptyState({ icon, children }: { icon?: ReactNode; children: ReactNode }) {
  return (
    <div className="bd-empty">
      {icon}
      <span>{children}</span>
    </div>
  );
}

/* ---------- label/value facts ---------- */
export function Facts({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="bd-facts">
      {items.map((item) => (
        <div className="bd-fact" key={item.label}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------- bar chart (CSS, no chart library) ---------- */
export function BarList({
  items,
  tone = 'brand',
}: {
  items: { label: string; value: number; display: string }[];
  tone?: 'brand' | 'accent' | 'info' | 'success' | 'warning';
}) {
  const max = Math.max(...items.map((i) => i.value), 1);
  return (
    <div className="bd-bars">
      {items.map((item) => (
        <div className="bd-bar-row" key={item.label}>
          <span className="bd-bar-label" title={item.label}>
            {item.label}
          </span>
          <span className="bd-bar-track">
            <span
              className="bd-bar-fill"
              data-tone={tone}
              style={{ width: `${Math.max((item.value / max) * 100, 1.5)}%` }}
            />
          </span>
          <span className="bd-bar-value">{item.display}</span>
        </div>
      ))}
    </div>
  );
}

/* ---------- subtle entrance ---------- */
export function FadeIn({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const reduced = useReducedMotion();
  if (reduced) return <>{children}</>;
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
