import { adminDb } from '@/lib/firebase/admin';
import { Customer } from '@/lib/types';

const COLLECTION = 'customers';

function adminEmailList(): string[] {
  return (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return adminEmailList().includes(email.toLowerCase());
}

/** Called after every successful login to ensure a customer profile exists / stays fresh. */
export async function upsertCustomer(input: {
  id: string;
  email: string;
  name: string;
  photoURL?: string | null;
}): Promise<Customer> {
  const ref = adminDb.collection(COLLECTION).doc(input.id);
  const existing = await ref.get();

  if (!existing.exists) {
    const customer: Customer = {
      id: input.id,
      email: input.email,
      name: input.name,
      photoURL: input.photoURL ?? null,
      totalOrders: 0,
      totalSpentUGX: 0,
      isAdmin: isAdminEmail(input.email),
      createdAt: Date.now(),
    };
    await ref.set(customer);
    return customer;
  }

  await ref.update({
    email: input.email,
    name: input.name,
    photoURL: input.photoURL ?? null,
    isAdmin: isAdminEmail(input.email),
  });
  return { ...(existing.data() as Customer), email: input.email, name: input.name };
}

export async function getCustomer(id: string): Promise<Customer | null> {
  const doc = await adminDb.collection(COLLECTION).doc(id).get();
  if (!doc.exists) return null;
  return doc.data() as Customer;
}

export async function getAllCustomers(): Promise<Customer[]> {
  const snap = await adminDb.collection(COLLECTION).orderBy('createdAt', 'desc').get();
  return snap.docs.map((d) => d.data() as Customer);
}

export async function recordCustomerPurchase(id: string, amountUGX: number): Promise<void> {
  const ref = adminDb.collection(COLLECTION).doc(id);
  const doc = await ref.get();
  const current = (doc.data() as Customer) || null;
  await ref.update({
    totalOrders: (current?.totalOrders || 0) + 1,
    totalSpentUGX: (current?.totalSpentUGX || 0) + amountUGX,
  });
}
