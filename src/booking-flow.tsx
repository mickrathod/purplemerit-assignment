'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { formatDate, formatMonth, formatTime, formatWeekday, SESSION } from './booking';
import type { AvailableDay, BookingReceipt } from './booking';
import { confirmBooking, getAvailability } from './booking-api';
import { Icon } from './graphics';

type Step = 'schedule' | 'review' | 'confirmed';
const STEPS = ['Date & time', 'Review', 'Confirmation'];
const CHUNK = 7;

export function BookingFlow() {
  const [step,setStep]=useState<Step>('schedule');
  const [days,setDays]=useState<AvailableDay[]>([]);
  const [week,setWeek]=useState(0);
  const [date,setDate]=useState('');
  const [time,setTime]=useState('');
  const [receipt,setReceipt]=useState<BookingReceipt|null>(null);
  const [loading,setLoading]=useState(true);
  const [loadError,setLoadError]=useState('');
  const [confirmError,setConfirmError]=useState('');
  const [refresh,setRefresh]=useState(0);
  const [saving,setSaving]=useState(false);
  const inFlight=useRef(false);
  const heading=useRef<HTMLHeadingElement>(null);
  const firstRender=useRef(true);

  useEffect(()=>{
    const controller=new AbortController();
    getAvailability(controller.signal).then(values=>{
      if(controller.signal.aborted) return;
      setDays(values);setWeek(0);
      setDate(values.find(day=>day.times.length)?.date??'');setTime('');
      setLoading(false);setLoadError('');
    }).catch(()=>{
      if(!controller.signal.aborted){setLoading(false);setLoadError('Couldn’t load times. Please try again.');}
    });
    return ()=>controller.abort();
  },[refresh]);

  useEffect(()=>{
    if(firstRender.current) firstRender.current=false;
    else heading.current?.focus({preventScroll:true});
  },[step]);

  const visible=days.slice(week*CHUNK,(week+1)*CHUNK);
  const selected=days.find(day=>day.date===date);
  const stepIndex=step==='schedule'?0:step==='review'?1:2;
  const title=step==='schedule'?'Select a date & time':step==='review'?'Review your booking':'Booking confirmed';

  function changeWeek(next:number) {
    const nextDays=days.slice(next*CHUNK,(next+1)*CHUNK);
    if(!nextDays.length) return;
    setWeek(next);
    const first=nextDays.find(day=>day.times.length);
    setDate(first?.date??'');setTime('');setConfirmError('');
  }
  async function confirm() {
    if(!date||!time||inFlight.current) return;
    inFlight.current=true;setSaving(true);setConfirmError('');
    try {
      const next=await confirmBooking({sessionId:SESSION.id,date,time});
      setReceipt(next);setStep('confirmed');
    } catch(error) { setConfirmError(error instanceof Error?error.message:'Couldn’t confirm the booking.'); }
    finally { inFlight.current=false;setSaving(false); }
  }
  function restart() {
    setReceipt(null);setTime('');setConfirmError('');setStep('schedule');
  }

  return <main className="booking-stage min-h-svh">
    <div className="booking-wrap mx-auto">
      <Link className="booking-home inline-flex items-center gap-2" href="/"><Icon name="arrow"/>Back to sign in</Link>
      <section className="booking-card grid" aria-labelledby="booking-title">
        <aside className="booking-summary">
          <div className="booking-avatar" aria-hidden="true">AK</div>
          <p className="booking-host">{SESSION.host}</p>
          <p className="booking-service">{SESSION.title}</p>
          <p className="booking-description">{SESSION.description}</p>
          <ul className="booking-facts grid gap-2" aria-label="Session information">
            <li><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>{SESSION.duration} minutes</li>
            <li><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="13" height="14" rx="2"/><path d="m16 10 5-4v12l-5-4"/></svg>Video call</li>
            <li><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>India Standard Time</li>
          </ul>
        </aside>
        <div className="booking-content">
          <ol className="booking-steps flex flex-wrap gap-x-3 gap-y-2" aria-label="Booking progress">
            {STEPS.map((name,i)=><li key={name} className={i<=stepIndex?'reached':''} aria-current={i===stepIndex?'step':undefined}><span>{i+1}</span>{name}</li>)}
          </ol>
          <h1 ref={heading} id="booking-title" tabIndex={-1} className="booking-title">{title}</h1>
          {step==='schedule'&&<>
            <p className="booking-caption">Choose a slot for your 30-minute video call. Times are shown in IST.</p>
            {loading && <p className="booking-status" role="status">Loading available times…</p>}
            {loadError && <div className="booking-status" role="alert">{loadError} <button className="booking-secondary" type="button" onClick={()=>{setLoading(true);setLoadError('');setRefresh(n=>n+1);}}>Retry</button></div>}
            {!loading&&!loadError&&visible.length>0&&<>
              <div className="booking-calendar-head flex items-center justify-between">
                <p>{formatMonth(visible[0].date)}{formatMonth(visible[0].date)!==formatMonth(visible.at(-1)!.date)?' – '+formatMonth(visible.at(-1)!.date):''}</p>
                <div className="flex gap-2">
                  <button className="booking-week" type="button" disabled={week===0} aria-label="Previous week" onClick={()=>changeWeek(week-1)}>‹</button>
                  <button className="booking-week" type="button" disabled={(week+1)*CHUNK>=days.length} aria-label="Next week" onClick={()=>changeWeek(week+1)}>›</button>
                </div>
              </div>
              <div className="booking-days grid grid-cols-7" role="group" aria-label="Available dates">
                {visible.map(day=><button key={day.date} type="button" className="booking-day" aria-label={formatDate(day.date)}
                  aria-pressed={date===day.date} disabled={!day.times.length} onClick={()=>{setDate(day.date);setTime('');setConfirmError('');}}>
                    <span>{formatWeekday(day.date)}</span><strong>{Number(day.date.slice(-2))}</strong>
                </button>)}
              </div>
              <p className="booking-times-title">{date?formatDate(date):'Available times'}</p>
              {selected?.times.length ? <div className="booking-times grid grid-cols-2 sm:grid-cols-3" role="group" aria-label="Available times">
                {selected.times.map(slot=><button key={slot} type="button" className="booking-time" aria-pressed={time===slot} onClick={()=>{setTime(slot);setConfirmError('');}}>{formatTime(slot)}</button>)}
              </div>:<p className="booking-status">No times on this date. Pick another day.</p>}
            </>}
            {!loading&&!loadError&&!visible.length && <p className="booking-status" role="status">No times are currently available.</p>}
            <div className="booking-actions"><button type="button" className="booking-primary" disabled={!selected?.times.includes(time)||loading} onClick={()=>setStep('review')}>Continue</button></div>
          </>}
          {step==='review'&&<>
            <p className="booking-caption">Check your session details before confirming.</p>
            <dl className="booking-details">
              <div><dt>Session</dt><dd>{SESSION.title}</dd></div>
              <div><dt>Creator</dt><dd>{SESSION.host}</dd></div>
              <div><dt>Date</dt><dd>{formatDate(date)}</dd></div>
              <div><dt>Time</dt><dd>{formatTime(time)} IST · {SESSION.duration} min</dd></div>
            </dl>
            {confirmError&&<p className="booking-status issue" role="alert">{confirmError}</p>}
            <div className="booking-actions flex flex-wrap gap-2">
              <button type="button" className="booking-secondary" disabled={saving} onClick={()=>{setConfirmError('');setStep('schedule');}}>Change date or time</button>
              <button type="button" className="booking-primary" disabled={saving} onClick={()=>void confirm()}>{saving?'Confirming…':'Confirm booking'}</button>
            </div>
          </>}
          {step==='confirmed' && receipt && <>
            <p className="booking-caption">Your demo booking is confirmed. No actual appointment or email was created.</p>
            <dl className="booking-details">
              <div><dt>Session</dt><dd>{SESSION.title} with {SESSION.host}</dd></div>
              <div><dt>Date</dt><dd>{formatDate(receipt.date)}</dd></div>
              <div><dt>Time</dt><dd>{formatTime(receipt.time)} IST</dd></div>
              <div><dt>Reference</dt><dd className="booking-reference">{receipt.reference}</dd></div>
            </dl>
            <div className="booking-actions"><button type="button" className="booking-secondary" onClick={restart}>Book another session</button></div>
          </>}
        </div>
      </section>
      <p className="booking-demo">Frontend demo · Sample availability only · No real appointment is created</p>
    </div>
  </main>;
}
