import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openingDays, SESSION, validateChoice } from '../src/booking';
import { GET, POST } from '../app/api/booking/route';

test('availability starts tomorrow in India and offers fourteen dates', () => {
  const days = openingDays(new Date('2026-12-16T20:30:00Z'));
  assert.equal(days[0].date, '2026-12-18');
  assert.equal(days.length, 14);
  assert.equal(new Set(days.map(day=>day.date)).size,14);
  assert.deepEqual(days.find(day=>day.date==='2026-12-20')?.times,[]);
});

test('slot validator rejects unavailable days and other session data', () => {
  const now = new Date('2026-12-16T12:00:00Z');
  const slot = openingDays(now).find(day=>day.times.length)!;
  const choice = {date:slot.date,time:slot.times[0],sessionId:SESSION.id};
  assert.deepEqual(validateChoice(choice,now),choice);
  for(const invalid of [
    {...choice,time:'23:00'}, {...choice,date:'2027-02-30'}, {...choice,date:'2026-12-20'},
    {...choice,sessionId:'not-a-session'}, {...choice,email:'demo@example.com'}, null,
  ]) assert.equal(validateChoice(invalid,now),null);
});

test('booking routes produce a demo receipt and reject unknown slots', async () => {
  const availability = GET();
  assert.equal(availability.status,200);
  assert.equal(availability.headers.get('cache-control'),'no-store');
  const data = await availability.json();
  const {date,times} = data.days.find((day:{times:string[]})=>day.times.length);
  const post = (body:unknown) => POST(new Request('http://localhost/api/booking', {
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),
  }));
  const confirmation = await post({sessionId:SESSION.id,date,time:times[0]});
  assert.equal(confirmation.status,201);
  const receipt = await confirmation.json();
  assert.equal(receipt.time,times[0]);
  assert.match(receipt.reference,/^DEMO-[A-F0-9]{8}$/);
  assert.equal((await post({sessionId:SESSION.id,date,time:'01:00'})).status,400);
});
