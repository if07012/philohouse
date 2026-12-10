-- Order storage for /order (replaces Google Sheets tabs Orders, Cookie Details, Spin Rewards, <orderId> invoices)

create table if not exists public.orders (
  id text primary key,
  order_date text not null default '',
  customer_name text not null default '',
  whatsapp text not null default '',
  address text not null default '',
  note text not null default '',
  sales text not null default '',
  order_type text not null default '',
  items text not null default '',
  total numeric(14,2) not null default 0,
  eligible_for_gift text not null default 'Tidak',
  spins_used int not null default 0,
  spin_completed text not null default 'Tidak',
  invoice_generated text not null default '',
  invoice_sent text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists orders_created_at_idx on public.orders (created_at desc);

create table if not exists public.order_items (
  id bigint generated always as identity primary key,
  order_id text not null references public.orders(id) on delete cascade,
  customer_name text not null default '',
  cookie_name text not null default '',
  size text not null default '',
  quantity int not null default 0,
  subtotal numeric(14,2) not null default 0
);
create index if not exists order_items_order_id_idx on public.order_items (order_id);

create table if not exists public.spin_rewards (
  id bigint generated always as identity primary key,
  order_id text not null references public.orders(id) on delete cascade,
  customer_name text not null default '',
  gift text not null
);
create index if not exists spin_rewards_order_id_idx on public.spin_rewards (order_id);

create table if not exists public.invoices (
  order_id text primary key references public.orders(id) on delete cascade,
  cookie_items jsonb not null default '[]'::jsonb,
  extra_items jsonb not null default '[]'::jsonb,
  discount jsonb,
  subtotal numeric(14,2) not null default 0,
  discount_amount numeric(14,2) not null default 0,
  total numeric(14,2) not null default 0,
  updated_at timestamptz not null default now()
);

-- Server-only tables: service role bypasses RLS, anon/publishable key gets nothing.
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.spin_rewards enable row level security;
alter table public.invoices enable row level security;
