import { NextResponse } from 'next/server';
import { listOrders, createOrder } from '../../order/lib/ordersDb';

export async function GET(request: Request) {
  try {
    let orders = await listOrders();

    // Sales role: only their own orders
    const role = request.headers.get('x-orders-role') || '';
    const salesId = request.headers.get('x-orders-sales') || '';
    if (role === 'sales' && salesId) {
      orders = orders.filter(
        (order) => String((order as Record<string, unknown>).Sales ?? '').trim() === salesId
      );
    }

    return NextResponse.json({ orders });
  } catch (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const orderData = body.orderData;
    if (!orderData?.orderId || !Array.isArray(orderData.items)) {
      return NextResponse.json({ error: 'orderData with orderId and items is required' }, { status: 400 });
    }

    const spin = body.spin ?? {};
    await createOrder(orderData, {
      eligibleForGift: spin.eligibleForGift ?? 'Tidak',
      spinsUsed: Number(spin.spinsUsed) || 0,
      spinCompleted: ['Ya', 'Tidak', 'Skipped'].includes(spin.spinCompleted) ? spin.spinCompleted : 'Tidak',
    });

    return NextResponse.json({ success: true, message: 'Order saved successfully' });
  } catch (error) {
    console.error('Error creating order:', error);
    return NextResponse.json({ error: 'Failed to save order' }, { status: 500 });
  }
}
