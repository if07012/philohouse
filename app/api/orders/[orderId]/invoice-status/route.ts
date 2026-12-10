import { NextResponse } from 'next/server';
import { updateInvoiceStatus } from '../../../../order/lib/ordersDb';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await params;
    const body = await request.json();

    if (!orderId) {
      return NextResponse.json({ error: 'Order ID is required' }, { status: 400 });
    }

    const result = await updateInvoiceStatus(orderId, {
      markGenerated: body.markGenerated === true,
      markSent: body.markSent === true,
    });
    if (!result) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: 'Invoice status updated',
      invoiceGenerated: result.invoiceGenerated,
      invoiceSent: result.invoiceSent,
    });
  } catch (error) {
    console.error('Error updating invoice status:', error);
    return NextResponse.json({ error: 'Failed to update invoice status' }, { status: 500 });
  }
}
