import { NextRequest, NextResponse } from 'next/server';
import { verifyWebhookSignature } from '@/lib/payments/julypay';
import { getOrderByProviderTransactionId, setOrderStatus } from '@/lib/data/orders';
import { recordCustomerPurchase } from '@/lib/data/customers';
import { getCouponByCode, incrementCouponRedemption } from '@/lib/data/coupons';

export const runtime = 'nodejs';

interface JulyPayWebhookPayload {
  id: string; // event id, e.g. evt_abc123
  type: string; // e.g. "transaction.completed"
  created: number;
  data: {
    id: number; // JulyPay's transaction_id
    reference: string;
    status: string;
  };
}

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get('x-julypay-signature');

  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: 'Invalid signature.' }, { status: 401 });
  }

  const payload: JulyPayWebhookPayload = JSON.parse(rawBody || '{}');
  const providerTransactionId = payload.data?.id != null ? String(payload.data.id) : null;
  if (!providerTransactionId) return NextResponse.json({ error: 'Missing transaction id.' }, { status: 400 });

  const order = await getOrderByProviderTransactionId(providerTransactionId);
  if (!order) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
  if (order.status === 'paid') return NextResponse.json({ ok: true }); // already processed, idempotent

  if (payload.type === 'transaction.completed') {
    await setOrderStatus(order.id, 'paid', payload.data.reference);
    await recordCustomerPurchase(order.customerId, order.totalUGX);
    if (order.couponCode) {
      const coupon = await getCouponByCode(order.couponCode);
      if (coupon) await incrementCouponRedemption(coupon.id);
    }
  } else if (payload.type === 'transaction.failed') {
    await setOrderStatus(order.id, 'failed');
  }
  // transaction.created / transaction.pending: no order status change needed yet.

  return NextResponse.json({ ok: true });
}
