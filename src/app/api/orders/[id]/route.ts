import { NextRequest, NextResponse } from 'next/server';
import { getVerifiedUser } from '@/lib/auth/verify';
import { getOrderById, setOrderStatus } from '@/lib/data/orders';
import { recordCustomerPurchase } from '@/lib/data/customers';
import { getCouponByCode, incrementCouponRedemption } from '@/lib/data/coupons';
import { checkCollectionStatus } from '@/lib/payments/julypay';

export const runtime = 'nodejs';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getVerifiedUser(req);
  if (!user) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });

  let order = await getOrderById(params.id);
  if (!order) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
  if (order.customerId !== user.uid) return NextResponse.json({ error: 'Not your order.' }, { status: 403 });

  // Active fallback: if the webhook hasn't resolved this yet, ask JulyPay directly.
  if (order.status === 'pending' && order.providerTransactionId) {
    const { status } = await checkCollectionStatus(order.providerTransactionId);
    if (status === 'completed') {
      await setOrderStatus(order.id, 'paid', order.paymentReference || undefined);
      await recordCustomerPurchase(order.customerId, order.totalUGX);
      if (order.couponCode) {
        const coupon = await getCouponByCode(order.couponCode);
        if (coupon) await incrementCouponRedemption(coupon.id);
      }
      order = await getOrderById(order.id);
    } else if (status === 'failed') {
      await setOrderStatus(order.id, 'failed');
      order = await getOrderById(order.id);
    }
  }

  return NextResponse.json({ order });
}
