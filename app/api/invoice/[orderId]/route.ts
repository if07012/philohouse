import { NextResponse } from 'next/server';
import { getInvoiceWithOrder } from '../../../order/lib/ordersDb';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await params;
    if (!orderId) {
      return NextResponse.json({ error: 'Order ID is required' }, { status: 400 });
    }

    const data = await getInvoiceWithOrder(orderId);
    if (!data) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error reading invoice:', error);
    return NextResponse.json({ error: 'Failed to read invoice' }, { status: 500 });
  }
}
