// One-off: copy Google Sheet order data into Supabase orders tables.
// Run: node scripts/migrate-orders-to-supabase.mjs
import fs from 'node:fs';
import { GoogleSpreadsheet } from 'google-spreadsheet';
import { JWT } from 'google-auth-library';

const env = {};
for (const line of fs.readFileSync(new URL('../.env', import.meta.url), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=(.*)$/);
  if (!m) continue;
  let v = m[2].trim();
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
  env[m[1]] = v;
}

const SHEET_ID = env.NEXT_PUBLIC_GOOGLE_SHEET_ID;
const REST = `https://${new URL(env.CONNECTION_STRING).hostname.replace(/^db\./, '')}/rest/v1`;
const KEY = env.SUPABASE_SERVICE_ROLE_KEY;

async function rest(path, body) {
  const res = await fetch(REST + path, {
    method: 'POST',
    headers: {
      apikey: KEY,
      Authorization: `Bearer ${KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=minimal',
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${path}: ${res.status} ${await res.text()}`);
}

const jwt = new JWT({
  email: env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
  key: env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  scopes: ['https://www.googleapis.com/auth/spreadsheets', 'https://www.googleapis.com/auth/drive.file'],
});
const doc = new GoogleSpreadsheet(SHEET_ID, jwt);
await doc.loadInfo();

const rows = async (title) => {
  const s = doc.sheetsByTitle[title];
  return s ? (await s.getRows()).map((r) => r.toObject()) : [];
};

const orders = await rows('Orders');
console.log('orders in sheet:', orders.length);

const orderRows = orders.map((o) => ({
  id: o['Order ID'],
  order_date: o['Order Date'] || '',
  customer_name: o['Customer Name'] || '',
  whatsapp: o.WhatsApp || '',
  address: o.Address || '',
  note: o.Note || '',
  sales: o.Sales || '',
  order_type: o['Order Type'] || '',
  items: o.Items || '',
  total: Number(o.Total) || 0,
  eligible_for_gift: o['Eligible for Gift'] || 'Tidak',
  spins_used: Number(o['Spins Used']) || 0,
  spin_completed: o['Spin Completed'] || 'Tidak',
  invoice_generated: o['Invoice Generated'] || '',
  invoice_sent: o['Invoice Sent'] || '',
})).filter((o) => o.id);

if (orderRows.length) await rest('/orders?on_conflict=id', orderRows);

const details = await rows('Cookie Details');
const itemRows = details.map((d) => ({
  order_id: d['Order ID'],
  customer_name: d['Customer Name'] || '',
  cookie_name: d['Cookie Name'] || '',
  size: d.Size || '',
  quantity: Number(d.Quantity) || 0,
  subtotal: Number(d.Subtotal) || 0,
})).filter((d) => d.order_id);
if (itemRows.length) await rest('/order_items', itemRows);

const rewards = await rows('Spin Rewards');
const rewardRows = rewards.map((r) => ({
  order_id: r['Order ID'],
  customer_name: r['Customer Name'] || '',
  gift: String(r.Gift ?? ''),
})).filter((r) => r.order_id && r.gift);
if (rewardRows.length) await rest('/spin_rewards', rewardRows);

// Per-order invoice tabs: parse the Col1..Col4 layout used by /api/invoice/save
const invoiceRows = [];
for (const order of orders) {
  const tab = doc.sheetsByTitle[String(order['Order ID'] || '').replace(/[\\/?*[\]]/g, '_').slice(0, 100)];
  if (!tab) continue;
  const data = (await tab.getRows()).map((r) => r.toObject());
  const cookie_items = [];
  const extra_items = [];
  let subtotal = 0, discountAmount = 0, total = 0, inItems = false, discount = null;
  for (const row of data) {
    const c1 = String(row.Col1 || '').trim();
    const c2 = String(row.Col2 ?? '');
    const c3 = Number(row.Col3) || 0;
    const c4 = Number(row.Col4) || 0;
    if (c1 === 'Item' && c2 === 'Size') inItems = true;
    else if (inItems && c1 && !['Subtotal', 'Diskon', 'Total'].includes(c1)) {
      if (c2 === '-' || c2 === '') extra_items.push({ name: c1, quantity: c3, unitPrice: c3 > 0 ? c4 / c3 : 0 });
      else cookie_items.push({ name: c1, size: c2, quantity: c3, subtotal: c4 });
    } else if (c1 === 'Subtotal') { inItems = false; subtotal = c4; }
    else if (c1 === 'Diskon') {
      discountAmount = Math.abs(c4);
      const m = c2.match(/(\d+)\s*%/);
      discount = m ? { type: 'percent', value: Number(m[1]) } : { type: 'fixed', value: discountAmount };
    } else if (c1 === 'Total') total = c4;
  }
  invoiceRows.push({
    order_id: order['Order ID'],
    cookie_items,
    extra_items,
    discount,
    subtotal,
    discount_amount: discountAmount,
    total,
  });
}
if (invoiceRows.length) await rest('/invoices?on_conflict=order_id', invoiceRows);

console.log('migrated', { orders: orderRows.length, items: itemRows.length, rewards: rewardRows.length, invoices: invoiceRows.length });
