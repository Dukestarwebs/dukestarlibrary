import { adminDb } from '@/lib/firebase/admin';
import { Order, OrderItem } from '@/lib/types';

const COLLECTION = 'orders';

export async function createOrder(input: {
  customerId: string;
  customerEmail: string;
  customerName: string;
  customerPhone?: string;
  items: OrderItem[];
  subtotalUGX: number;
  discountUGX: number;
  totalUGX: number;
  couponCode?: string | null;
}): Promise<Order> {
  const ref = adminDb.collection(COLLECTION).doc();
  const now = Date.now();
  const order: Order = {
    id: ref.id,
    customerId: input.customerId,
    customerEmail: input.customerEmail,
    customerName: input.customerName,
    customerPhone: input.customerPhone ?? null,
    items: input.items,
    subtotalUGX: input.subtotalUGX,
    discountUGX: input.discountUGX,
    totalUGX: input.totalUGX,
    couponCode: input.couponCode ?? null,
    status: 'pending',
    paymentProvider: 'julypay',
    paymentReference: null,
    providerTransactionId: null,
    createdAt: now,
    updatedAt: now,
  };
  await ref.set(order);
  return order;
}

export async function getOrderById(id: string): Promise<Order | null> {
  const doc = await adminDb.collection(COLLECTION).doc(id).get();
  if (!doc.exists) return null;
  return doc.data() as Order;
}

export async function getOrdersByCustomer(customerId: string): Promise<Order[]> {
  const snap = await adminDb
    .collection(COLLECTION)
    .where('customerId', '==', customerId)
    .orderBy('createdAt', 'desc')
    .get();
  return snap.docs.map((d) => d.data() as Order);
}

export async function getAllOrders(limit = 100): Promise<Order[]> {
  const snap = await adminDb
    .collection(COLLECTION)
    .orderBy('createdAt', 'desc')
    .limit(limit)
    .get();
  return snap.docs.map((d) => d.data() as Order);
}

export async function setOrderStatus(
  id: string,
  status: Order['status'],
  paymentReference?: string
): Promise<void> {
  await adminDb
    .collection(COLLECTION)
    .doc(id)
    .update({
      status,
      ...(paymentReference ? { paymentReference } : {}),
      updatedAt: Date.now(),
    });
}

/** Stores JulyPay's transaction id + reference right after the STK push is sent. */
export async function setOrderPaymentInfo(
  id: string,
  info: { providerTransactionId: string; paymentReference: string }
): Promise<void> {
  await adminDb.collection(COLLECTION).doc(id).update({
    providerTransactionId: info.providerTransactionId,
    paymentReference: info.paymentReference,
    updatedAt: Date.now(),
  });
}

/** Used by the webhook handler to find which order a JulyPay event belongs to. */
export async function getOrderByProviderTransactionId(providerTransactionId: string): Promise<Order | null> {
  const snap = await adminDb
    .collection(COLLECTION)
    .where('providerTransactionId', '==', providerTransactionId)
    .limit(1)
    .get();
  if (snap.empty) return null;
  return snap.docs[0].data() as Order;
}
