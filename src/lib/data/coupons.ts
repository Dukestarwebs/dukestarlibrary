import { adminDb } from '@/lib/firebase/admin';
import { Coupon } from '@/lib/types';

const COLLECTION = 'coupons';

export async function getAllCoupons(): Promise<Coupon[]> {
  const snap = await adminDb.collection(COLLECTION).orderBy('createdAt', 'desc').get();
  return snap.docs.map((d) => d.data() as Coupon);
}

export async function getCouponByCode(code: string): Promise<Coupon | null> {
  const snap = await adminDb
    .collection(COLLECTION)
    .where('code', '==', code.trim().toUpperCase())
    .limit(1)
    .get();
  if (snap.empty) return null;
  return snap.docs[0].data() as Coupon;
}

export async function createCoupon(
  input: Omit<Coupon, 'id' | 'createdAt' | 'timesRedeemed'>
): Promise<Coupon> {
  const ref = adminDb.collection(COLLECTION).doc();
  const coupon: Coupon = {
    ...input,
    code: input.code.trim().toUpperCase(),
    id: ref.id,
    timesRedeemed: 0,
    createdAt: Date.now(),
  };
  await ref.set(coupon);
  return coupon;
}

export async function updateCoupon(id: string, updates: Partial<Coupon>): Promise<void> {
  await adminDb.collection(COLLECTION).doc(id).update(updates);
}

export async function deleteCoupon(id: string): Promise<void> {
  await adminDb.collection(COLLECTION).doc(id).delete();
}

export async function incrementCouponRedemption(id: string): Promise<void> {
  await adminDb
    .collection(COLLECTION)
    .doc(id)
    .update({ timesRedeemed: (await adminDb.collection(COLLECTION).doc(id).get()).data()?.timesRedeemed + 1 || 1 });
}

/** Validates a coupon and returns the discount in UGX for a given subtotal, or an error message. */
export function calculateDiscount(
  coupon: Coupon,
  subtotalUGX: number
): { discountUGX: number } | { error: string } {
  if (!coupon.active) return { error: 'This coupon is no longer active.' };
  if (coupon.expiresAt && Date.now() > coupon.expiresAt) return { error: 'This coupon has expired.' };
  if (coupon.maxRedemptions && coupon.timesRedeemed >= coupon.maxRedemptions) {
    return { error: 'This coupon has reached its redemption limit.' };
  }
  const discount =
    coupon.type === 'percent' ? Math.round((subtotalUGX * coupon.value) / 100) : coupon.value;
  return { discountUGX: Math.min(discount, subtotalUGX) };
}
