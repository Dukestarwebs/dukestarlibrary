import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/verify';
import { getAllCustomers } from '@/lib/data/customers';

export async function GET(req: NextRequest) {
  const { user, error } = await requireAdmin(req);
  if (!user) return NextResponse.json({ error }, { status: 403 });
  const customers = await getAllCustomers();
  return NextResponse.json({ customers });
}
