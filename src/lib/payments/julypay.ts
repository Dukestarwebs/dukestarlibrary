/**
 * JulyPay payment integration (wired to the real API docs)
 * --------------------------------------------------------------------------
 * JulyPay is a wallet-based mobile money API. The flow is NOT a hosted
 * checkout redirect - it's an STK push:
 *   1. We call POST /wallet/collect-payment with the customer's phone + amount.
 *   2. JulyPay sends an STK push to the customer's phone (MTN/Airtel auto-detected).
 *   3. The customer approves on their phone.
 *   4. JulyPay notifies us via webhook (transaction.completed/failed), and we
 *      also support active polling via GET /wallet/collections/{id}/status
 *      as a fallback for when the webhook isn't registered yet.
 * --------------------------------------------------------------------------
 */

const BASE_URL = process.env.JULYPAY_BASE_URL || 'https://app.julypay.net/api/v1';
const isSandbox = !process.env.JULYPAY_API_KEY;

function authHeaders() {
  return {
    Authorization: `Bearer ${process.env.JULYPAY_API_KEY}`,
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
}

export interface CollectPaymentParams {
  orderId: string;
  amountUGX: number;
  customerPhone: string;
  customerName: string;
}

export interface CollectPaymentResult {
  success: boolean;
  /** JulyPay's numeric transaction id - use this to match webhooks and poll status */
  providerTransactionId?: string;
  /** JulyPay's reference string, e.g. API_COL_... - stored for your own records */
  reference?: string;
  status?: 'processing' | 'pending' | 'completed' | 'failed';
  error?: string;
}

/** Step 1: kick off the STK push asking the customer to approve payment on their phone. */
export async function collectPayment(params: CollectPaymentParams): Promise<CollectPaymentResult> {
  if (params.amountUGX < 1000 || params.amountUGX > 5_000_000) {
    return { success: false, error: 'Amount must be between UGX 1,000 and UGX 5,000,000.' };
  }

  if (isSandbox) {
    console.warn('[julypay] Running in SANDBOX mode - no real STK push was sent.');
    return {
      success: true,
      providerTransactionId: `SANDBOX-${params.orderId}`,
      reference: `SANDBOX-${params.orderId}`,
      status: 'completed', // sandbox auto-approves instantly so you can test the full flow
    };
  }

  try {
    const res = await fetch(`${BASE_URL}/wallet/collect-payment`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        customer_phone: normalizeUgandaPhone(params.customerPhone),
        amount: Math.round(params.amountUGX),
        description: `Dukestar Library order ${params.orderId}`,
        customer_name: params.customerName,
      }),
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      return { success: false, error: data.message || `JulyPay error (${res.status})` };
    }

    return {
      success: true,
      providerTransactionId: String(data.data.transaction_id),
      reference: data.data.reference,
      status: data.data.status, // "processing"
    };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Unknown payment error' };
  }
}

/** Step 2 (fallback/polling): actively check a collection's status instead of waiting for the webhook. */
export async function checkCollectionStatus(
  providerTransactionId: string
): Promise<{ status: 'processing' | 'pending' | 'completed' | 'failed' | 'unknown' }> {
  if (isSandbox || providerTransactionId.startsWith('SANDBOX-')) {
    return { status: 'completed' };
  }

  try {
    const res = await fetch(`${BASE_URL}/wallet/collections/${providerTransactionId}/status`, {
      headers: authHeaders(),
    });
    const data = await res.json();
    if (!res.ok || !data.success) return { status: 'unknown' };
    return { status: data.data.status };
  } catch {
    return { status: 'unknown' };
  }
}

/** Verifies a webhook actually came from JulyPay using their documented HMAC-SHA256 scheme. */
export function verifyWebhookSignature(rawBody: string, signatureHeader: string | null): boolean {
  if (isSandbox) return true;
  const secret = process.env.JULYPAY_WEBHOOK_SECRET;
  if (!signatureHeader || !secret) return false;

  const crypto = require('crypto');
  const expected = 'sha256=' + crypto.createHmac('sha256', secret).update(rawBody).digest('hex');

  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signatureHeader));
  } catch {
    return false; // length mismatch etc - definitely not equal
  }
}

/** Accepts 256XXXXXXXXX, 0XXXXXXXXX, or +256XXXXXXXXX and normalizes to 256XXXXXXXXX. */
export function normalizeUgandaPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('256')) return digits;
  if (digits.startsWith('0')) return '256' + digits.slice(1);
  return '256' + digits;
}
