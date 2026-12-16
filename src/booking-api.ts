import type { AvailableDay, BookingChoice, BookingReceipt } from './booking';
export async function getAvailability(signal?: AbortSignal): Promise<AvailableDay[]> {
  const response = await fetch('/api/booking', {cache:'no-store', signal});
  if (!response.ok) throw Error('Couldn’t load times. Please try again.');
  return (await response.json()).days;
}
export async function confirmBooking(choice: BookingChoice): Promise<BookingReceipt> {
  const response = await fetch('/api/booking', {
    method:'POST', cache:'no-store', headers:{'Content-Type':'application/json'},body:JSON.stringify(choice),
  });
  if(!response.ok) {
    const detail = await response.json().catch(()=>null);
    throw Error(typeof detail?.message === 'string' ? detail.message : 'Couldn’t confirm the booking. Please try again.');
  }
  return response.json();
}
