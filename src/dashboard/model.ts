export const weekdays = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'] as const;
export type Range = [number,number];
export type Day = { active:boolean; ranges:Range[] };
export type Block = { id:string; start:string; end:string; label:string };
export const rules = { breakMinutes:15, noticeHours:24, horizonDays:30 };
export const ruleChoices = { breakMinutes:[0,5,10,15,30,60], noticeHours:[0,1,2,12,24,48], horizonDays:[7,14,30,60,90] };
export const zones = ['Asia/Kolkata (IST)','Europe/London (UK)','America/New_York (ET)','America/Los_Angeles (PT)','UTC'];
export type Settings = {
  days:Day[]; blocks:Block[]; zone:string; rules:typeof rules;
  prices:{video:string; voice:string};
};
export function initialSettings(): Settings {
  const ranges:Range[][] = [
    [[600,780],[900,1080]], [[600,780],[840,1080]], [[600,1080]], [[660,780],[840,1080]], [[600,960]], [[660,840]], [],
  ];
  return {days:ranges.map((r,i)=>({active:i!==6,ranges:r})),blocks:[{id:'trip',start:'2026-10-15',end:'2026-10-18',label:'Travelling'}],
    zone:zones[0],rules:{...rules},prices:{video:'1500',voice:'800'}};
}
export function clock(minutes:number) {
  const h=Math.floor(minutes/60)%24;const m=minutes%60;
  return (h%12||12)+':'+String(m).padStart(2,'0')+(h<12?' AM':' PM');
}
export function rangeText(r: Range) { return clock(r[0])+' – '+clock(r[1]); }
export function validRange(range:Range, existing:Range[], gap=0) {
  const [start,end]=range;
  return Number.isInteger(start)&&Number.isInteger(end)&&start>=0&&end<=1440&&start<end
    && !existing.some(([a,b])=>start<b+gap&&end>a-gap);
}
export function nextRange(ranges:Range[], gap=0): Range {
  const latest=ranges.at(-1)?.[1]??600;
  for(let n=Math.min(latest+60,1380);n+60<=1440;n+=30) if(validRange([n,Math.min(n+120,1440)],ranges,gap)) return [n,Math.min(n+120,1440)];
  for(let n=540;n+30<=1440;n+=30) if(validRange([n,n+30],ranges,gap)) return [n,n+30];
  return [600,660];
}
export function sameHours(a:Day,b:Day) { return a.active===b.active&&JSON.stringify(a.ranges)===JSON.stringify(b.ranges); }
export function clonedDay(day:Day): Day { return {active:true,ranges:day.ranges.map(([a,b])=>[a,b])}; }
export const requests = [
  {id:'priya',name:'Priya Sharma',nick:'Priya',handle:'@priya.wellness',history:'First-time booking',since:'Fan since Aug 2026',format:'Video',minutes:30,price:'₹1,500',date:'Thu, Oct 8 · 4:00 – 4:30 PM',expiry:'22h',message:'Excited to chat about my wellness routine — first time booking!',note:'1 other request for this time · the first one you accept gets the slot'},
  {id:'rohan',name:'Rohan Mehta',nick:'Rohan',handle:'@rohan.lifts',history:'Booked 2 calls before',since:'Fan since Jun 2026',format:'Voice',minutes:15,price:'₹800',date:'Fri, Oct 9 · 11:00 – 11:15 AM',expiry:'40h',message:'Quick fitness Q&A, following up on your last reel.',note:''},
] as const;
export type RequestItem = typeof requests[number];
export const upcoming = [
  {id:'kabir',name:'Kabir Singh',date:'Today · 4:00 PM',badge:'TODAY',day:'5',time:'4:00 – 4:30 PM',format:'Video',minutes:30,price:'₹1,500'},
  {id:'ananya',name:'Ananya Rao',date:'Wed, Oct 7',badge:'WED',day:'7',time:'6:00 – 6:15 PM',format:'Voice',minutes:15,price:'₹800'},
  {id:'meera',name:'Meera Iyer',date:'Sat, Oct 10',badge:'SAT',day:'10',time:'12:00 – 12:30 PM',format:'Video',minutes:30,price:'₹1,500'},
] as const;
export type UpcomingItem = typeof upcoming[number];
