import { NextResponse } from 'next/server';
import { isDemoAction } from '../../../src/demo-api';

export async function POST(request: Request) {
  const value: unknown = await request.json().catch(() => null);
  if (!value || typeof value !== 'object' || Object.keys(value).length !== 2 ||
      !('demo' in value) || value.demo !== true || !('action' in value) || !isDemoAction(value.action)) {
    return NextResponse.json({ ok: false, message: 'Unsupported demo request.' }, { status: 400 });
  }
  // The demo endpoint deliberately never accepts or persists any credentials,
  // name, email, phone number, verification code, or image.
  return NextResponse.json({ ok: true, action: value.action }, { headers: { 'Cache-Control': 'no-store' } });
}
