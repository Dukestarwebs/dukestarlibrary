import { NextRequest } from 'next/server';
import { adminAuth } from '@/lib/firebase/admin';
import { isAdminEmail } from '@/lib/data/customers';

export async function getVerifiedUser(req: NextRequest) {
  const header = req.headers.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return null;
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    return decoded;
  } catch {
    return null;
  }
}

export async function requireUser(req: NextRequest) {
  const user = await getVerifiedUser(req);
  if (!user) return { user: null, error: 'Not signed in.' as const };
  return { user, error: null };
}

export async function requireAdmin(req: NextRequest) {
  const user = await getVerifiedUser(req);
  if (!user) return { user: null, error: 'Not signed in.' as const };
  if (!isAdminEmail(user.email)) return { user: null, error: 'Not authorized.' as const };
  return { user, error: null };
}
