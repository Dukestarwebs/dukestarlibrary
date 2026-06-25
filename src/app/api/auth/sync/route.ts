import { NextRequest, NextResponse } from 'next/server';
import { getVerifiedUser } from '@/lib/auth/verify';
import { upsertCustomer } from '@/lib/data/customers';

export async function POST(req: NextRequest) {
  const user = await getVerifiedUser(req);
  if (!user) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });

  const customer = await upsertCustomer({
    id: user.uid,
    email: user.email || '',
    name: user.name || user.email || 'Reader',
    photoURL: user.picture || null,
  });

  return NextResponse.json({ isAdmin: customer.isAdmin });
}
