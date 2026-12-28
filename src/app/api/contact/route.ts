import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { confirmedTestReceipt } from '@/integrations/smairys.de/confirmed';

const synthetic = z.object({
  name: z.string().min(2).max(100),
  email: z.literal('pilot@example.invalid'),
  phone: z.literal('').optional(),
  service: z.enum(['Webseiten', 'SEO', 'Ads']),
  budget_range: z.string().min(1).max(100),
  start_time: z.string().min(1).max(100),
  honeypot: z.literal(''),
});
const receipt = z.strictObject({
  accepted: z.literal(true),
  environment: z.literal('test'),
  eventId: z.uuidv4(),
});

// This isolated QA transport cannot be repurposed as a public mail relay.
export async function POST(req: Request) {
  if (
    process.env.VERCEL || process.env.VERCEL_ENV ||
    process.env.SMAIRYS_ENVIRONMENT !== 'test' ||
    process.env.SMAIRYS_LOCAL_SINK !== 'enabled' ||
    req.headers.get('host') !== '127.0.0.1:3221' ||
    req.headers.get('origin') !== 'http://127.0.0.1:3221'
  ) {
    return NextResponse.json({ message: 'Das Formular ist derzeit nicht verfügbar.' }, { status: 503 });
  }
  const input = synthetic.safeParse(await req.json().catch(() => null));
  if (!input.success) {
    return NextResponse.json({ message: 'Bitte nur Testdaten mit pilot@example.invalid verwenden.' }, { status: 400 });
  }
  const eventId = randomUUID();
  try {
    // The sink receives only the receipt identifier, never the entered data.
    const response = await fetch('http://127.0.0.1:3222/sink', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventId }),
      redirect: 'error',
      signal: AbortSignal.timeout(2000),
    });
    if (response.status !== 202 || !/^application\/json(?:;|$)/i.test(response.headers.get('content-type') ?? '')) {
      throw Error();
    }
    const result = receipt.parse(await response.json());
    if (result.eventId !== eventId) throw Error();
    confirmedTestReceipt(eventId);
    return NextResponse.json({ testAccepted: true }, { status: 200 });
  } catch {
    return NextResponse.json({ message: 'Testannahme nicht bestätigt.' }, { status: 502 });
  }
}
