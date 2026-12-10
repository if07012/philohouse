import { NextResponse } from 'next/server';
import { saveInvoice, type InvoiceSaveBody } from '../../../order/lib/ordersDb';

export async function POST(request: Request) {
  try {
    const body: InvoiceSaveBody = await request.json();
    if (!body?.orderId || !body.order) {
      return NextResponse.json({ error: 'orderId and order are required' }, { status: 400 });
    }

    const result = await saveInvoice(body);
    return NextResponse.json({ success: true, message: 'Invoice saved', ...result });
  } catch (error) {
    console.error('Error saving invoice:', error);
    return NextResponse.json({ error: 'Failed to save invoice' }, { status: 500 });
  }
}
