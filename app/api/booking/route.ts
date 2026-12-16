import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { openingDays, SESSION, validateChoice, ZONE } from '../../../src/booking';
import type { BookingReceipt } from '../../../src/booking';

const headers = {'Cache-Control':'no-store'};

export function GET() {
  return NextResponse.json({ session: SESSION, timeZone: ZONE, days: openingDays() }, { headers });
}

export async function POST(request: Request) {
  // Demo requests contain only one synthetic session ID and a slot, with no personal data.
  const choice = validateChoice(await request.json().catch(() => null));
  if (!choice) return NextResponse.json(
    { message: 'That time is no longer available. Please select another slot.' },
    { status: 400, headers },
  );
  const receipt: BookingReceipt = {
    ...choice, timeZone: ZONE, reference: 'DEMO-'+randomUUID().slice(0,8).toUpperCase(),
  };
  return NextResponse.json(receipt,{status:201,headers});
}
