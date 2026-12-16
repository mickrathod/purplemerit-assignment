export const ZONE = 'Asia/Kolkata';
const DATE_FORMAT = new Intl.DateTimeFormat('en-CA', {
  timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
});

export const SESSION = {
  id: 'creator-intro',
  title: 'One-on-one video call',
  host: 'Aanya Kapoor',
  duration: 30,
  description: 'Book a private session to talk through your ideas and get feedback.',
} as const;

const MOCK_SLOTS = ['10:00', '11:30', '13:00', '15:00', '16:30', '18:00'] as const;
const DAY = 86_400_000;
export type AvailableDay = { date: string; times: string[] };
export type BookingChoice = { date: string; time: string; sessionId: typeof SESSION.id };
export type BookingReceipt = BookingChoice & { reference: string; timeZone: typeof ZONE };

function fromDateKey(date: string) {
  return new Date(date + 'T00:00:00Z');
}

export function openingDays(now = new Date()): AvailableDay[] {
  const parts = Object.fromEntries(DATE_FORMAT.formatToParts(now).map(({type,value}) => [type,value]));
  const firstDay = Date.UTC(Number(parts.year), Number(parts.month)-1, Number(parts.day));
  return Array.from({length:14}, (_,index) => {
    const day = new Date(firstDay + DAY * (index+1));
    const weekday = day.getUTCDay();
    return {
      date: day.toISOString().slice(0,10),
      times: weekday===0 ? [] : MOCK_SLOTS.filter((_,i) => (weekday+index+i)%4!==0),
    };
  });
}

export function validateChoice(value: unknown, now = new Date()): BookingChoice | null {
  if (!value || typeof value !== 'object' || Object.keys(value).length !== 3 ||
      !('date' in value) || typeof value.date !== 'string' ||
      !('time' in value) || typeof value.time !== 'string' ||
      !('sessionId' in value) || value.sessionId !== SESSION.id) return null;
  const wantedTime = value.time;
  const found = openingDays(now).find(day => day.date===value.date && day.times.includes(wantedTime));
  return found ? { date: found.date, time: wantedTime, sessionId: SESSION.id } : null;
}

const longDate = new Intl.DateTimeFormat('en-IN',{timeZone:'UTC', weekday:'long', month:'long',day:'numeric',year:'numeric'});
const monthFormat = new Intl.DateTimeFormat('en-IN',{timeZone:'UTC', month:'long',year:'numeric'});
const weekdayFormat = new Intl.DateTimeFormat('en-IN',{timeZone:'UTC',weekday:'short'});
const timeFormat = new Intl.DateTimeFormat('en-IN',{timeZone:'UTC',hour:'numeric',minute:'2-digit',hour12:true});
export function formatDate(date: string) { return longDate.format(fromDateKey(date)); }
export function formatMonth(date: string) { return monthFormat.format(fromDateKey(date)); }
export function formatWeekday(date: string) { return weekdayFormat.format(fromDateKey(date)); }
export function formatTime(time: string) { return timeFormat.format(new Date('2000-01-01T'+time+':00Z')); }
