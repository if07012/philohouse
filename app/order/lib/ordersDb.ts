// Supabase (PostgREST) storage for /order — replaces the Google Sheet tabs
// Orders, Cookie Details, Spin Rewards and the per-order invoice tabs.
// Server-only: uses the service-role key (RLS on these tables has no policies).

const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? '';

function restBase(): string {
  const explicit = process.env.SUPABASE_URL?.trim();
  if (explicit) return `${explicit.replace(/\/$/, '')}/rest/v1`;
  // Derive from the Postgres connection string: db.<ref>.supabase.co -> https://<ref>.supabase.co
  const conn = process.env.CONNECTION_STRING?.trim();
  if (conn) {
    try {
      const host = new URL(conn).hostname.replace(/^db\./, '');
      return `https://${host}/rest/v1`;
    } catch {}
  }
  throw new Error('SUPABASE_URL or CONNECTION_STRING is required');
}

const enc = encodeURIComponent;

async function rest<T = null>(path: string, init: RequestInit & { prefer?: string } = {}): Promise<T> {
  const { prefer, headers, ...restInit } = init;
  const res = await fetch(`${restBase()}${path}`, {
    ...restInit,
    cache: 'no-store',
    headers: {
      apikey: KEY,
      Authorization: `Bearer ${KEY}`,
      'Content-Type': 'application/json',
      ...(prefer ? { Prefer: prefer } : {}),
      ...(headers as Record<string, string>),
    },
  });
  if (!res.ok) throw new Error(`Supabase ${res.status} ${path}: ${await res.text()}`);
  const text = await res.text();
  return (text ? JSON.parse(text) : null) as T;
}

export interface OrderPayload {
  orderId: string;
  orderDate: string;
  customer: { name: string; whatsapp: string; address: string; note: string; sales?: string };
  orderType: string;
  items: { name: string; size: string; quantity: number; subtotal: number }[];
  total: number;
}

interface OrderRow {
  id: string;
  order_date: string;
  customer_name: string;
  whatsapp: string;
  address: string;
  note: string;
  sales: string;
  order_type: string;
  items: string;
  total: number;
  eligible_for_gift: string;
  spins_used: number;
  spin_completed: string;
  invoice_generated: string;
  invoice_sent: string;
}

interface ItemRow {
  order_id: string;
  customer_name: string;
  cookie_name: string;
  size: string;
  quantity: number;
  subtotal: number;
}

interface InvoiceRow {
  order_id: string;
  cookie_items: { name: string; size: string; quantity: number; subtotal: number }[];
  extra_items: { name: string; quantity: number; unitPrice: number }[];
  discount: { type: 'percent' | 'fixed'; value: number } | null;
  subtotal: number;
  discount_amount: number;
  total: number;
}

interface SpinRewardRow {
  order_id: string;
  gift: string;
}

function toOrder(r: OrderRow) {
  return {
    'Order ID': r.id,
    'Order Date': r.order_date,
    'Customer Name': r.customer_name,
    WhatsApp: r.whatsapp,
    Address: r.address,
    Note: r.note,
    Sales: r.sales,
    'Order Type': r.order_type,
    Items: r.items,
    Total: Number(r.total),
    'Eligible for Gift': r.eligible_for_gift,
    'Spins Used': r.spins_used,
    'Spin Completed': r.spin_completed,
    'Invoice Generated': r.invoice_generated,
    'Invoice Sent': r.invoice_sent,
  };
}

function toCookieDetail(r: ItemRow) {
  return {
    'Order ID': r.order_id,
    'Customer Name': r.customer_name,
    'Cookie Name': r.cookie_name,
    Size: r.size,
    Quantity: r.quantity,
    Subtotal: Number(r.subtotal),
  };
}

function orderColumns(o: OrderPayload) {
  return {
    id: o.orderId,
    order_date: o.orderDate,
    customer_name: o.customer.name,
    whatsapp: o.customer.whatsapp,
    address: o.customer.address,
    note: o.customer.note ?? '',
    sales: o.customer.sales ?? '',
    order_type: o.orderType === 'single' ? 'Single (Satuan)' : 'Hampers',
    total: o.total,
    items: o.items
      .map((i) => `${i.name} ${i.size} x ${i.quantity} = Rp ${i.subtotal.toLocaleString('id-ID')}`)
      .join(' | '),
  };
}

function itemRows(o: OrderPayload) {
  return o.items.map((i) => ({
    order_id: o.orderId,
    customer_name: o.customer.name,
    cookie_name: i.name,
    size: i.size,
    quantity: i.quantity,
    subtotal: i.subtotal,
  }));
}

function invoiceCookieDetails(inv: InvoiceRow) {
  return inv.cookie_items.map((c) => ({
    'Cookie Name': c.name,
    Size: c.size,
    Quantity: Number(c.quantity),
    Subtotal: Number(c.subtotal),
  }));
}

export async function listOrders() {
  const [orders, items, rewards, invoices] = await Promise.all([
    rest<OrderRow[]>('/orders?select=*&order=created_at.desc'),
    rest<ItemRow[]>('/order_items?select=*'),
    rest<SpinRewardRow[]>('/spin_rewards?select=*'),
    rest<InvoiceRow[]>('/invoices?select=*'),
  ]);

  const detailsByOrder = new Map<string, ItemRow[]>();
  for (const i of items) {
    const list = detailsByOrder.get(i.order_id) ?? [];
    list.push(i);
    detailsByOrder.set(i.order_id, list);
  }
  const giftsByOrder = new Map<string, string[]>();
  for (const r of rewards) {
    const list = giftsByOrder.get(r.order_id) ?? [];
    list.push(r.gift);
    giftsByOrder.set(r.order_id, list);
  }
  const invoiceByOrder = new Map(invoices.map((i) => [i.order_id, i]));

  return orders.map((row) => {
    const inv = invoiceByOrder.get(row.id);
    const merged: Record<string, unknown> = {
      ...toOrder(row),
      cookieDetails: (detailsByOrder.get(row.id) ?? []).map(toCookieDetail),
      gifts: giftsByOrder.get(row.id) ?? [],
    };
    if (inv) {
      Object.assign(merged, {
        cookieDetails: invoiceCookieDetails(inv),
        extraItems: inv.extra_items,
        discount: inv.discount ?? undefined,
        subtotal: Number(inv.subtotal),
        discountAmount: Number(inv.discount_amount),
        total: Number(inv.total),
      });
    }
    return merged;
  });
}

export async function getOrderWithDetails(orderId: string) {
  const rows = await rest<OrderRow[]>(`/orders?select=*&id=eq.${enc(orderId)}`);
  if (!rows.length) return null;
  const [items, rewards] = await Promise.all([
    rest<ItemRow[]>(`/order_items?select=*&order_id=eq.${enc(orderId)}`),
    rest<SpinRewardRow[]>(`/spin_rewards?select=*&order_id=eq.${enc(orderId)}`),
  ]);
  return {
    order: toOrder(rows[0]),
    cookieDetails: items.map(toCookieDetail),
    gifts: rewards.map((r) => r.gift),
  };
}

export async function getOrderBasic(orderId: string) {
  const result = await getOrderWithDetails(orderId);
  if (!result) return null;
  return { ...result.order, cookieDetails: result.cookieDetails };
}

export async function createOrder(orderData: OrderPayload, spin: { eligibleForGift: string; spinsUsed: number; spinCompleted: string }) {
  await rest('/orders', {
    method: 'POST',
    prefer: 'return=minimal',
    body: JSON.stringify({
      ...orderColumns(orderData),
      eligible_for_gift: spin.eligibleForGift,
      spins_used: spin.spinsUsed,
      spin_completed: spin.spinCompleted,
    }),
  });
  if (orderData.items.length) {
    await rest('/order_items', {
      method: 'POST',
      prefer: 'return=minimal',
      body: JSON.stringify(itemRows(orderData)),
    });
  }
}

/** Replaces the cookie lines of an order. Returns false when the order does not exist. */
export async function updateOrder(orderId: string, orderData: OrderPayload) {
  const updated = await rest<{ id: string }[]>(`/orders?id=eq.${enc(orderId)}`, {
    method: 'PATCH',
    prefer: 'return=representation',
    body: JSON.stringify(orderColumns(orderData)),
  });
  if (!updated?.length) return false;

  await rest(`/order_items?order_id=eq.${enc(orderId)}`, { method: 'DELETE', prefer: 'return=minimal' });
  if (orderData.items.length) {
    await rest('/order_items', {
      method: 'POST',
      prefer: 'return=minimal',
      body: JSON.stringify(itemRows(orderData)),
    });
  }
  return true;
}

export async function updateSpin(orderId: string, spinsUsed: number, spinCompleted: string) {
  const updated = await rest<{ id: string }[]>(`/orders?id=eq.${enc(orderId)}`, {
    method: 'PATCH',
    prefer: 'return=representation',
    body: JSON.stringify({ spins_used: spinsUsed, spin_completed: spinCompleted }),
  });
  return !!updated?.length;
}

export async function updateInvoiceStatus(orderId: string, mark: { markGenerated?: boolean; markSent?: boolean }) {
  const patch: Record<string, string> = {};
  const now = formatDateForSheet();
  if (mark.markGenerated) patch.invoice_generated = now;
  if (mark.markSent) patch.invoice_sent = now;
  if (!Object.keys(patch).length) return null;

  const updated = await rest<OrderRow[]>(`/orders?id=eq.${enc(orderId)}`, {
    method: 'PATCH',
    prefer: 'return=representation',
    body: JSON.stringify(patch),
  });
  if (!updated?.length) return null;
  return { invoiceGenerated: updated[0].invoice_generated, invoiceSent: updated[0].invoice_sent };
}

export async function addSpinReward(orderId: string, customerName: string, gift: string) {
  await rest('/spin_rewards', {
    method: 'POST',
    prefer: 'return=minimal',
    body: JSON.stringify({ order_id: orderId, customer_name: customerName, gift }),
  });
}

export interface InvoiceSaveBody {
  orderId: string;
  order: {
    'Order ID': string;
    cookieDetails: { 'Cookie Name': string; Size: string; Quantity: number; Subtotal: number }[];
  };
  extraItems?: { name: string; quantity: number; unitPrice: number }[];
  discount?: { type: 'percent' | 'fixed'; value: number };
  subtotal: number;
  discountAmount: number;
  total: number;
}

export async function saveInvoice(body: InvoiceSaveBody) {
  await rest('/invoices', {
    method: 'POST',
    prefer: 'resolution=merge-duplicates,return=minimal',
    body: JSON.stringify({
      order_id: body.orderId,
      cookie_items: (body.order.cookieDetails ?? []).map((c) => ({
        name: c['Cookie Name'],
        size: c.Size,
        quantity: Number(c.Quantity) || 0,
        subtotal: Number(c.Subtotal) || 0,
      })),
      extra_items: body.extraItems ?? [],
      discount: body.discount ?? null,
      subtotal: body.subtotal,
      discount_amount: body.discountAmount,
      total: body.total,
      updated_at: new Date().toISOString(),
    }),
  });

  await rest(`/orders?id=eq.${enc(body.orderId)}`, {
    method: 'PATCH',
    prefer: 'return=minimal',
    body: JSON.stringify({ invoice_generated: formatDateForSheet() }),
  });

  return { invoiceGenerated: formatDateForSheet() };
}

/** Invoice + order metadata for the invoice view page. Null when no invoice was saved. */
export async function getInvoiceWithOrder(orderId: string) {
  const [invoices, orders] = await Promise.all([
    rest<InvoiceRow[]>(`/invoices?select=*&order_id=eq.${enc(orderId)}`),
    rest<OrderRow[]>(`/orders?select=*&id=eq.${enc(orderId)}`),
  ]);
  if (!invoices.length) return null;
  const inv = invoices[0];
  const order = orders[0];
  if (!order) return null;

  return {
    order: {
      'Order ID': order.id,
      'Order Date': order.order_date,
      'Customer Name': order.customer_name,
      WhatsApp: order.whatsapp,
      Address: order.address,
      Note: order.note ?? '',
      'Order Type': order.order_type || 'Single (Satuan)',
      Total: Number(inv.total),
      cookieDetails: invoiceCookieDetails(inv),
    },
    extraItems: inv.extra_items ?? [],
    discount: inv.discount ?? undefined,
    subtotal: Number(inv.subtotal),
    discountAmount: Number(inv.discount_amount),
    total: Number(inv.total),
  };
}

export function formatDateForSheet(): string {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}
