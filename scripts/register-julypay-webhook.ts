/**
 * Run once after you deploy, to register your webhook URL with JulyPay.
 *
 *   npx tsx scripts/register-julypay-webhook.ts https://yourdomain.com
 *
 * Copy the "secret" from the response into JULYPAY_WEBHOOK_SECRET in your
 * Vercel project's environment variables (then redeploy).
 */
const baseUrl = process.env.JULYPAY_BASE_URL || 'https://app.julypay.net/api/v1';
const apiKey = process.env.JULYPAY_API_KEY;
const siteUrl = process.argv[2];

async function main() {
  if (!apiKey) {
    console.error('Set JULYPAY_API_KEY in your environment before running this script.');
    process.exit(1);
  }
  if (!siteUrl) {
    console.error('Usage: npx tsx scripts/register-julypay-webhook.ts https://yourdomain.com');
    process.exit(1);
  }

  const res = await fetch(`${baseUrl}/webhooks`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      url: `${siteUrl.replace(/\/$/, '')}/api/payments/julypay/webhook`,
      events: ['transaction.completed', 'transaction.failed'],
      description: 'Dukestar Library order payments',
    }),
  });

  const data = await res.json();
  if (!res.ok || !data.success) {
    console.error('Failed to register webhook:', data);
    process.exit(1);
  }

  console.log('Webhook registered!');
  console.log('Webhook ID:', data.data.id);
  console.log('Secret (put this in JULYPAY_WEBHOOK_SECRET):', data.data.secret);
}

main();
