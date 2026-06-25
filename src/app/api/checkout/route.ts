import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth/verify';
import { getBookById } from '@/lib/data/books';
import { createOrder, setOrderStatus, setOrderPaymentInfo } from '@/lib/data/orders';
import { getCouponByCode, calculateDiscount, incrementCouponRedemption } from '@/lib/data/coupons';
import { recordCustomerPurchase } from '@/lib/data/customers';
import { collectPayment } from '@/lib/payments/julypay';
import { OrderItem } from '@/lib/types';

interface CheckoutBody {
  items: { bookId: string; quantity: number }[];
  couponCode?: string;
  customerName: string;
  customerPhone: string;
}

export async function POST(req: NextRequest) {
  const { user, error } = await requireUser(req);
  if (!user) return NextResponse.json({ error }, { status: 401 });

  const body: CheckoutBody = await req.json();
  if (!body.items?.length) {
    return NextResponse.json({ error: 'Your cart is empty.' }, { status: 400 });
  }
  if (!body.customerPhone) {
    return NextResponse.json({ error: 'A phone number is required to send the payment prompt.' }, { status: 400 });
  }

  // Re-fetch every book's real price from Firestore - never trust amounts from the client.
  const orderItems: OrderItem[] = [];
  for (const line of body.items) {
    const book = await getBookById(line.bookId);
    if (!book) continue;
    orderItems.push({
      bookId: book.id,
      title: book.title,
      author: book.author,
      coverUrl: book.coverUrl,
      priceUGX: book.priceUGX,
      quantity: Math.max(1, line.quantity || 1),
    });
  }
  if (orderItems.length === 0) {
    return NextResponse.json({ error: 'None of the items in your cart could be found.' }, { status: 400 });
  }

  const subtotalUGX = orderItems.reduce((sum, i) => sum + i.priceUGX * i.quantity, 0);

  let discountUGX = 0;
  let coupon = null;
  if (body.couponCode) {
    coupon = await getCouponByCode(body.couponCode);
    if (coupon) {
      const result = calculateDiscount(coupon, subtotalUGX);
      if ('discountUGX' in result) discountUGX = result.discountUGX;
    }
  }

  const totalUGX = subtotalUGX - discountUGX;

  const order = await createOrder({
    customerId: user.uid,
    customerEmail: user.email || '',
    customerName: body.customerName || user.name || 'Reader',
    customerPhone: body.customerPhone,
    items: orderItems,
    subtotalUGX,
    discountUGX,
    totalUGX,
    couponCode: coupon?.code ?? null,
  });

  const payment = await collectPayment({
    orderId: order.id,
    amountUGX: totalUGX,
    customerPhone: body.customerPhone,
    customerName: order.customerName,
  });

  if (!payment.success) {
    await setOrderStatus(order.id, 'failed');
    return NextResponse.json({ error: payment.error || 'Payment could not be started.' }, { status: 502 });
  }

  await setOrderPaymentInfo(order.id, {
    providerTransactionId: payment.providerTransactionId!,
    paymentReference: payment.reference!,
  });

  // Sandbox mode resolves instantly since there's no real STK push to wait for yet.
  if (payment.status === 'completed') {
    await setOrderStatus(order.id, 'paid', payment.reference);
    if (coupon) await incrementCouponRedemption(coupon.id);
    await recordCustomerPurchase(user.uid, totalUGX);
  }

  // The customer now needs to approve the STK push notification on their phone.
  // The success page polls /api/orders/[id], which actively syncs status with JulyPay.
  return NextResponse.json({ orderId: order.id });
}
