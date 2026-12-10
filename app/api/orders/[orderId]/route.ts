import { NextResponse } from 'next/server';
import { getOrderWithDetails, updateOrder, updateSpin } from '../../../order/lib/ordersDb';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await params;
    if (!orderId) {
      return NextResponse.json({ error: 'Order ID is required' }, { status: 400 });
    }

    const result = await getOrderWithDetails(orderId);
    if (!result) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching order:', error);
    return NextResponse.json({ error: 'Failed to fetch order' }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await params;
    const body = await request.json();
    if (!orderId || !body.orderData) {
      return NextResponse.json({ error: 'Order ID and orderData are required' }, { status: 400 });
    }

    const found = await updateOrder(orderId, body.orderData);
    if (!found) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Order updated successfully' });
  } catch (error) {
    console.error('Error updating order:', error);
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await params;
    const { spinsUsed, spinCompleted } = await request.json();

    if (!orderId) {
      return NextResponse.json({ error: 'Order ID is required' }, { status: 400 });
    }
    if (typeof spinsUsed !== 'number' || !['Ya', 'Tidak', 'Skipped'].includes(spinCompleted)) {
      return NextResponse.json(
        { error: 'spinsUsed (number) and spinCompleted (Ya|Tidak|Skipped) are required' },
        { status: 400 }
      );
    }

    const found = await updateSpin(orderId, spinsUsed, spinCompleted);
    if (!found) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Spin status updated' });
  } catch (error) {
    console.error('Error updating spin status:', error);
    return NextResponse.json({ error: 'Failed to update spin status' }, { status: 500 });
  }
}
