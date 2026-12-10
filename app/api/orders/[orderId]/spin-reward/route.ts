import { NextResponse } from 'next/server';
import { addSpinReward } from '../../../../order/lib/ordersDb';

export async function POST(request: Request) {
  try {
    const { orderId, customerName, gift } = await request.json();
    if (!orderId || !gift) {
      return NextResponse.json({ error: 'orderId and gift are required' }, { status: 400 });
    }

    await addSpinReward(orderId, customerName ?? '', String(gift));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error saving spin reward:', error);
    return NextResponse.json({ error: 'Failed to save spin reward' }, { status: 500 });
  }
}
