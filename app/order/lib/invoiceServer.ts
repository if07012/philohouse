import { getInvoiceWithOrder, getOrderBasic } from './ordersDb';

export type { InvoiceSaveBody } from './ordersDb';

export async function getInvoiceByOrderId(orderId: string) {
  if (!orderId) return null;
  return getInvoiceWithOrder(orderId);
}

export type OrderBasic = NonNullable<Awaited<ReturnType<typeof getOrderBasic>>>;

export async function getOrderByOrderId(orderId: string) {
  if (!orderId) return null;
  return getOrderBasic(orderId);
}

export function getBaseUrl(): string {
  if (process.env.NEXT_PUBLIC_BASE_URL) {
    return process.env.NEXT_PUBLIC_BASE_URL;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "https://your-domain.com";
}
