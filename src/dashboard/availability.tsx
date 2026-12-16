'use client';
import { useEffect,useState } from 'react';
import type { FormEvent } from 'react';
import { clonedDay, clock, nextRange, rangeText, ruleChoices, rules, sameHours, validRange, weekdays, zones } from './model';
import type { Block, Range, Settings } from './model';
import './availability-extras.css';
import { Btn,Check,Dialog,Glyph } from './ui';

type Edit={day:number;index:number;range:Range};
type Props={settings:Settings; change:(next:Settings)=>void; dirty:boolean; busy:boolean; save:(override?:Settings,done?:()=>void)=>void; discard?:()=>void; back:()=>void; copyLink:()=>void; combined:boolean; configured:boolean};
const times=Array.from({length:49},(_,n)=>n*30);
const monthShort=(iso:string)=>new Intl.DateTimeFormat('en-US',{month:'short',timeZone:'UTC'}).format(new Date(iso+'T00:00:00Z')).toUpperCase();

function TimeSelect({current,change,label,taken,openOnMount=false}:{current:number;change:(v:number)=>void;label:string;taken:(v:number)=>boolean;openOnMount?:boolean}) {
  const [open,setOpen]=useState(openOnMount);
  const from=Math.max(0,Math.min(43,times.indexOf(current)-2));
  return <div className="d-time-control" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false);}} onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();setOpen(false);}}}>
    <button className="d-btn d-btn-light" type="button" aria-label={label+' '+clock(current)} aria-expanded={open} onClick={()=>setOpen(!open)}>{clock(current)} <Glyph name="down"/></button>
    {open&&<div className="d-time-menu" role="group" aria-label={label}>
      <div className="d-time-items" ref={el=>{if(el&&el.scrollTop===0&&from)el.scrollTop=(el.children[from] as HTMLElement)?.offsetTop??0;}}>
        {times.map(v=><button key={v} type="button" disabled={taken(v)&&v!==current} className={v===current?'current':''} onClick={()=>{change(v);setOpen(false);}}>
          {v===1440?'12:00 AM (+1)':clock(v)} {v===current?<Glyph name="check"/>:taken(v)?<small>In use</small>:null}
        </button>)}
      </div>
      <p>Times already in your hours are greyed out.</p>
    </div>}
  </div>;
}


type AvailabilityTab = 'availability'|'pricing';
const dayMs=86_400_000;
const dateAt=(year:number,month:number,day:number)=>new Date(Date.UTC(year,month,day));
const dateKey=(date:Date)=>date.toISOString().slice(0,10);
const parseDate=(iso:string)=>new Date(iso+'T00:00:00Z');
const formatDate=(iso:string,opts:Intl.DateTimeFormatOptions)=>new Intl.DateTimeFormat('en-US',{...opts,timeZone:'UTC'}).format(parseDate(iso));
const shortDate=(iso:string)=>formatDate(iso,{weekday:'short',month:'short',day:'numeric'});
const confirmedSamples=[
  {date:'2026-10-21',name:'Ananya Rao',details:'Wed, Oct 21 · 6:00 PM · Voice'},
  {date:'2026-10-22',name:'Mamaearth',details:'Thu, Oct 22 · 2:00 PM · Video'},
];

function TimeOffDialog({blocks,preview,close,onAdd}:{blocks:Block[];preview:boolean;close:()=>void;onAdd:(start:string,end:string,label:string)=>void}) {
  const [month,setMonth]=useState(()=>dateAt(2026,9,1));
  const [anchor,setAnchor]=useState(preview?'2026-10-20':'');
  const [finish,setFinish]=useState(preview?'2026-10-22':'');
  const [note,setNote]=useState(preview?'Goa shoot':'');
  const [error,setError]=useState('');
  const year=month.getUTCFullYear(), monthIndex=month.getUTCMonth();
  const count=dateAt(year,monthIndex+1,0).getUTCDate();
  const offset=(month.getUTCDay()+6)%7;
  const start=anchor&&finish&&finish<anchor?finish:anchor;
  const end=anchor&&finish&&finish>anchor?finish:anchor;
  const daysOff=start?Math.round((+parseDate(end)-+parseDate(start))/dayMs)+1:0;
  const affected=start?confirmedSamples.filter(c=>c.date>=start&&c.date<=end):[];
  const monthStart=dateKey(month), monthEnd=dateKey(dateAt(year,monthIndex,count));
  const visibleBlocks=blocks.filter(b=>b.start<=monthEnd&&b.end>=monthStart);
  const overlaps=(from:string,to:string)=>blocks.some(b=>from<=b.end&&to>=b.start);
  function pick(iso:string) {
    setError('');
    if(!anchor||finish){setAnchor(iso);setFinish('');return;}
    const from=iso<anchor?iso:anchor,to=iso>anchor?iso:anchor;
    if(overlaps(from,to)){setError('Choose a range that doesn’t include dates already unavailable.');return;}
    setFinish(iso);
  }
  function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if(!start||overlaps(start,end)){setError('Choose dates that aren’t already unavailable.');return;}
    onAdd(start,end,note.trim()||'Unavailable');
  }
  const monthName=new Intl.DateTimeFormat('en-US',{month:'long',year:'numeric',timeZone:'UTC'}).format(month);
  return <div className="d-time-off-wrap"><Dialog title="Add unavailable days" onClose={close}>
    <form className="d-time-off-form" onSubmit={submit}>
      <header><h2>Add unavailable days</h2><p className="d-muted">Pick the days you’re not available. No one can book you on these days.</p></header>
      <section className="d-time-off-calendar" aria-label="Unavailable days calendar">
        <div className="d-calendar-heading">
          <button type="button" aria-label="Previous month" onClick={()=>setMonth(dateAt(year,monthIndex-1,1))}><img src="/availability/prev.svg" alt="" /></button>
          <strong aria-live="polite">{monthName}</strong>
          <button type="button" aria-label="Next month" onClick={()=>setMonth(dateAt(year,monthIndex+1,1))}><img src="/availability/next.svg" alt="" /></button>
        </div>
        <div className="d-calendar-grid">
          {['Mo','Tu','We','Th','Fr','Sa','Su'].map(d=><span key={d} className="d-calendar-weekday">{d}</span>)}
          {Array.from({length:offset},(_,n)=><span key={'empty-'+n}/>)}
          {Array.from({length:count},(_,n)=>{
            const iso=dateKey(dateAt(year,monthIndex,n+1));
            const existing=blocks.find(b=>iso>=b.start&&iso<=b.end);
            const elapsed=iso<'2026-10-12';
            const selected=!!start&&iso>=start&&iso<=end;
            const classes=['d-calendar-day',existing?'blocked':'',elapsed?'elapsed':'',selected?'selected':'',selected&&iso===start?'range-start':'',selected&&iso===end?'range-end':''].filter(Boolean).join(' ');
            return <button type="button" className={classes} key={iso} disabled={!!existing||elapsed} aria-pressed={selected}
              aria-label={formatDate(iso,{weekday:'long',month:'long',day:'numeric',year:'numeric'})+(existing?' (already unavailable: '+existing.label+')':'')}
              onClick={()=>pick(iso)}>{n+1}</button>;
          })}
        </div>
        {visibleBlocks.map(b=><p key={b.id} className="d-calendar-caption">{formatDate(b.start,{month:'short',day:'numeric'})}{b.start===b.end?'':b.start.slice(0,7)===b.end.slice(0,7)?'–'+Number(b.end.slice(-2)):' – '+formatDate(b.end,{month:'short',day:'numeric'})} is already unavailable ({b.label})</p>)}
      </section>
      {start&&<p className="d-time-off-summary" aria-live="polite"><img src="/availability/calendar.svg" alt=""/>{shortDate(start)}{start!==end?' – '+shortDate(end):''} · {daysOff} {daysOff===1?'day':'days'} unavailable</p>}
      <label className="d-time-off-note">Note for yourself (optional)<input name="label" maxLength={36} value={note} onChange={e=>setNote(e.target.value)}/></label>
      {affected.length>0&&<aside className="d-time-off-warning" aria-label="Booked calls affected">
        <strong><img src="/availability/warning.svg" alt=""/>{affected.length} booked {affected.length===1?'call falls':'calls fall'} on these days</strong>
        <ul>{affected.map(c=><li key={c.date}><b>{c.name}</b> <span>{c.details}</span></li>)}</ul>
        <p>These calls stay booked. If you can’t make one, cancel it from Upcoming — they’ll get your booking link to pick another time.</p>
      </aside>}
      {error&&<p className="d-form-error" role="alert">{error}</p>}
      <div className="d-buttons"><Btn onClick={close}>Cancel</Btn><Btn kind="dark" type="submit" disabled={!start}>Add unavailable days</Btn></div>
    </form>
  </Dialog></div>;
}

export function Availability({settings,change,dirty,busy,save,discard,back,copyLink,combined,configured}:Props) {
  const {days,blocks}=settings;
  const [editing,setEditing]=useState<Edit|null>(null);
  const [copySource,setCopySource]=useState<number|null>(null);
  const [targets,setTargets]=useState<number[]>([]);
  const [adding,setAdding]=useState(false);
  const [tab,setTab]=useState<AvailabilityTab>('availability');
  const [pendingTab,setPendingTab]=useState<AvailabilityTab|null>(null);
  const [seed,setSeed]=useState('');
  const [demoSaving,setDemoSaving]=useState(false);
  const [demoSaved,setDemoSaved]=useState(false);
  useEffect(()=>{
    const state=new URLSearchParams(location.search).get('availability')??'';
    setSeed(state);
    if(state==='add-hours')setEditing({day:0,index:2,range:[1140,1260]});
    if(state==='copy-hours'||state==='copy-again'){
      const again=state==='copy-again';
      setCopySource(again?1:0);setTargets(again?[5]:[1,2,3,4]);
      if(again){
        change({...settings,days:settings.days.map((d,i)=>i<5?clonedDay(settings.days[0]):d)});
      }
    }
    if(state==='time-off')setAdding(true);
    if(state==='unsaved-tab')setPendingTab('pricing');
    if(state==='pricing')setTab('pricing');
    if(state==='saved')setDemoSaved(true);
    if(state==='saving'){
      setDemoSaving(true);
      const timer=window.setTimeout(()=>{setDemoSaving(false);setDemoSaved(true);},2600);
      return()=>window.clearTimeout(timer);
    }
  },[]);
  const saving=busy||demoSaving;
  function switchTab(next:AvailabilityTab) {
    if(next===tab)return;
    if(dirty||editing){setPendingTab(next);return;}
    setTab(next);setCopySource(null);
  }
  function finishSwitch() {
    if(pendingTab)setTab(pendingTab);
    setPendingTab(null);setEditing(null);setCopySource(null);
  }
  useEffect(()=>{if(copySource===null)return;
    const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape')setCopySource(null);};
    window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey);
  },[copySource]);
  function setDay(index:number, day:typeof days[number]) {
    change({...settings,days:days.map((d,i)=>i===index?day:d)});
  }
  function toggle(index:number) {
    const d=days[index];setEditing(null);setCopySource(null);
    setDay(index,{active:!d.active,ranges:!d.active&&!d.ranges.length?[[600,780]]:d.ranges});
  }
  function edit(day:number,index:number) {
    setCopySource(null);
    setEditing({day,index,range:days[day].ranges[index]??nextRange(days[day].ranges,settings.rules.breakMinutes)});
  }
  function acceptRange() {
    if(!editing)return; const {day,index,range}=editing;
    const ranges=days[day].ranges.filter((_,i)=>i!==index);
    if(!validRange(range,ranges,settings.rules.breakMinutes))return;
    setDay(day,{active:true,ranges:[...ranges,range].sort((a,b)=>a[0]-b[0])});setEditing(null);
  }
  function saveAll(done?:()=>void) {
    if(!editing){save(undefined,done);return;}
    const {day,index,range}=editing;
    const rest=days[day].ranges.filter((_,i)=>i!==index);
    if(!validRange(range,rest,settings.rules.breakMinutes))return;
    const next={...settings,days:days.map((d,i)=>i===day?{active:true,ranges:[...rest,range].sort((a,b)=>a[0]-b[0])}:d)};
    setEditing(null);
    change(next);
    save(next,done);
  }
  const validDraft=editing&&validRange(editing.range,days[editing.day].ranges.filter((_,i)=>i!==editing.index),settings.rules.breakMinutes);
  function applyCopy() {
    if(copySource===null||!targets.length)return;
    change({...settings,days:days.map((d,i)=>targets.includes(i)?clonedDay(days[copySource]):d)});
    setCopySource(null);setTargets([]);
  }
  function addBlock(start:string,end:string,label:string) {
    change({...settings,blocks:[...blocks,{id:'time-off-'+start+'-'+end,start,end,label}].sort((a,b)=>a.start.localeCompare(b.start))});
    setAdding(false);setSeed('');
  }
  const copyTargets=copySource===null?[]:days.map((day,i)=>({i,day,same:sameHours(day,days[copySource])})).filter(row=>row.i!==copySource);
  const matchingDays=copyTargets.filter(row=>row.same).map(row=>weekdays[row.i].slice(0,3));
  return <div className="d-availability">
    <button type="button" className="d-back" onClick={back}><Glyph name="left"/>Bookings</button>
    <div className="d-page-heading">
      <div><h1>{combined?'Availability & pricing':'Availability'}</h1><p>Set when people can book you, and what your calls cost.</p></div>
      <div className="d-heading-actions">
        <label className="d-zone"><Glyph name="globe"/><select aria-label="Time zone" value={settings.zone} onChange={e=>change({...settings,zone:e.target.value})}>{zones.map(z=><option key={z}>{z}</option>)}</select><Glyph name="down"/></label>
        <Btn kind="dark" disabled={saving||(!dirty&&!editing)||(!!editing&&!validDraft)||Object.values(settings.prices).some(p=>!p)} onClick={()=>saveAll()}>{saving?'Saving…':'Save availability'}</Btn>
      </div>
    </div>
    {combined&&<div className="d-tabs d-pricing-tabs" role="group" aria-label="Availability and pricing">
      <Btn kind={tab==='availability'?'dark':'text'} icon="calendar" aria-pressed={tab==='availability'} onClick={()=>switchTab('availability')}>Availability</Btn>
      <Btn kind={tab==='pricing'?'dark':'text'} icon="money" aria-pressed={tab==='pricing'} onClick={()=>switchTab('pricing')}>Pricing</Btn>
    </div>}
    <div className="d-availability-grid">
      {tab==='availability'?<section className="d-panel d-week" aria-label="Weekly hours">
        <h2>Weekly hours</h2><p className="d-muted">Set when you’re free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI agent’s hours while it’s on.</p>
        <div className="d-week-list">
          {days.map((day,i)=>{
            const activeEdit=editing?.day===i?editing:null;
            const rest=activeEdit?day.ranges.filter((_,j)=>j!==activeEdit.index):[];
            const valid=activeEdit&&validRange(activeEdit.range,rest,settings.rules.breakMinutes);
            return <div className={'d-day-row '+(day.active?'on':'off')} key={weekdays[i]}>
              <div className="d-day-label"><Check checked={day.active} onChange={()=>toggle(i)} label={'Enable '+weekdays[i]}/><span>{weekdays[i]}</span></div>
              <div className="d-day-times">
                {day.active?<><div className="d-day-slots">
                  {day.ranges.map((range,j)=><Btn key={range.join('-')} onClick={()=>edit(i,j)} aria-label={'Edit '+weekdays[i]+' '+rangeText(range)}>{rangeText(range)}</Btn>)}
                  {!activeEdit&&<Btn className="d-add" icon="plus" aria-label={'Add hours for '+weekdays[i]} onClick={()=>edit(i,day.ranges.length)}/>}
                </div>
                {activeEdit&&<div className="d-slot-editor">
                  <TimeSelect current={activeEdit.range[0]} label="Start time" openOnMount={seed==='add-hours'} taken={v=>!validRange([v,activeEdit.range[1]],rest,settings.rules.breakMinutes)} change={v=>setEditing({...activeEdit,range:[v,activeEdit.range[1]]})}/>
                  <span>–</span>
                  <TimeSelect current={activeEdit.range[1]} label="End time" taken={v=>!validRange([activeEdit.range[0],v],rest,settings.rules.breakMinutes)} change={v=>setEditing({...activeEdit,range:[activeEdit.range[0],v]})}/>
                  <Btn kind="dark" icon="check" aria-label="Apply time range" disabled={!valid} onClick={acceptRange}/>
                  <Btn icon="close" aria-label="Cancel time range" onClick={()=>setEditing(null)}/>
                  {activeEdit.index<day.ranges.length&&<Btn kind="text" aria-label="Remove time range" onClick={()=>{setDay(i,{active:rest.length>0,ranges:rest});setEditing(null);}}>Remove</Btn>}
                </div>}</>:<span className="d-muted">Unavailable</span>}
              </div>
              <Btn className="d-copy-day" kind="text" disabled={!day.active} aria-label={'Copy '+weekdays[i]+' hours'} onClick={()=>{setEditing(null);setTargets([]);setSeed('');setCopySource(copySource===i?null:i);}}>Copy</Btn>
              {copySource===i&&<div className="d-copy-pop" role="dialog" aria-label={'Copy '+weekdays[i]+' hours'}>
                <strong>Copy {weekdays[i]}’s hours to</strong><p className="d-muted">{day.ranges.map(rangeText).join(', ')}</p>
                {matchingDays.length>0&&<p className="d-note">{matchingDays.slice(0,-1).join(', ')}{matchingDays.length>1?' and ':''}{matchingDays.at(-1)} already {matchingDays.length===1?'has':'have'} these hours — nothing to copy there.</p>}
                {copyTargets.map(({day:target,i:targetIndex,same})=><div className="d-copy-line" key={targetIndex}>
                  <Check checked={same||targets.includes(targetIndex)} disabled={same} label={'Copy to '+weekdays[targetIndex]} onChange={()=>setTargets(t=>t.includes(targetIndex)?t.filter(x=>x!==targetIndex):[...t,targetIndex])}/><span>{weekdays[targetIndex]}</span>
                  <small>{same?'Same hours':!target.active?'Turns it on':''}</small>
                </div>)}
                <p className="d-muted">Replaces the hours on the days you pick.</p>
                <div className="d-buttons"><Btn onClick={()=>setCopySource(null)}>Cancel</Btn><Btn kind="dark" disabled={!targets.length} onClick={applyCopy}>Copy {targets.length===1?'to '+weekdays[targets[0]]:targets.length?'to '+targets.length+' days':'hours'}</Btn></div>
              </div>}
            </div>;
          })}
        </div>
        <div className="d-note d-week-note"><Glyph name="shield"/><span>Changes to your hours only apply to new bookings — calls already booked won’t change. Every request needs your approval, and unanswered requests expire after 48h or 2h before the call.</span></div>
      </section>:<section className="d-panel d-week d-prices">
        <h2>Call pricing</h2><p className="d-muted">Set what fans pay for a one-on-one call.</p>
        {(['video','voice'] as const).map(type=><label key={type} className="d-price-field"><span><Glyph name={type==='video'?'camera':'phone'}/> {type==='video'?'Video call · 30 min':'Voice call · 15 min'}</span><div>₹ <input type="number" aria-label={type+' price in rupees'} min="0" max="999999" value={settings.prices[type]} onChange={e=>change({...settings,prices:{...settings.prices,[type]:e.target.value.replace(/[^0-9]/g,'').slice(0,6)}})}/></div></label>)}
      </section>}
      <aside className="d-side-stack">
        <section className="d-panel">
          <h2>Unavailable days</h2><p className="d-muted">No one can book you on these days. If your AI agent is on, it still takes brand calls.</p>
          {blocks.map(b=><div className="d-block" key={b.id}><div className="d-block-date"><small>{monthShort(b.start)}</small><strong>{Number(b.start.slice(-2))}{b.start!==b.end?'–'+Number(b.end.slice(-2)):''}</strong></div>
            <div><strong>{b.label}</strong><small>Unavailable all day</small></div><Btn kind="text" icon="close" aria-label={'Remove '+b.label} onClick={()=>change({...settings,blocks:blocks.filter(x=>x.id!==b.id)})}/></div>)}
          <Btn className="d-full" onClick={()=>{setSeed('');setAdding(true);}}>Add unavailable days</Btn>
        </section>
        <section className="d-panel">
          <h2>Booking rules</h2><p className="d-muted">Recommended settings — most creators keep these.</p>
          {([
            ['breakMinutes','Break between calls',(v:number)=>v?v+' min':'No break'],['noticeHours','Notice before a booking',(v:number)=>v?v+' hours':'No notice'],
            ['horizonDays','Book up to',(v:number)=>v+' days ahead'],
          ] as const).map(([key,label,format])=><label key={key} className="d-rule"><span>{label}</span>
            <span className="d-rule-select"><select value={settings.rules[key]} onChange={e=>change({...settings,rules:{...settings.rules,[key]:Number(e.target.value)}})}>{ruleChoices[key].map(v=><option key={v} value={v}>{format(v)}</option>)}</select><Glyph name="down"/></span></label>)}
          <Btn kind="text" className="d-reset" onClick={()=>change({...settings,rules:{...rules}})}>Reset to recommended</Btn>
        </section>
        {!combined&&!configured&&!dirty&&!editing&&copySource===null&&<section className="d-panel d-barter">
          <h2>Barter collaborations</h2><p className="d-muted">Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower count.</p>
          <strong>● Available to you — under 10,000 Instagram followers</strong>
          <p className="d-muted">AI never takes a barter call, even if your AI agent is on. You’ll handle those yourself.</p>
        </section>}
      </aside>
    </div>
    <div className="d-float-link"><Glyph name="globe"/><span><small>Your booking page</small><strong>creator.link/aisha</strong></span><Btn onClick={copyLink}>Copy</Btn><a href="/book" className="d-btn d-btn-dark" target="_blank" rel="noreferrer"><Glyph name="external"/>Open</a></div>
    {adding&&<TimeOffDialog blocks={blocks} preview={seed==='time-off'} close={()=>{setAdding(false);setSeed('');}} onAdd={addBlock}/>}
    {pendingTab&&<div className="d-tab-warning"><Dialog title="Save changes to availability?" onClose={()=>setPendingTab(null)} small close={false}>
      <h2>Save changes to availability?</h2>
      <p className="d-muted">You changed your weekly hours. Save them before switching tabs, or discard your changes.</p>
      <div className="d-buttons d-leave-buttons">
        <Btn disabled={busy} onClick={()=>{discard?.();finishSwitch();}}>Discard</Btn>
        <Btn kind="dark" disabled={busy||(!!editing&&!validDraft)} onClick={()=>dirty||editing?saveAll(finishSwitch):finishSwitch()}>{busy?'Saving…':'Save availability'}</Btn>
      </div>
      <Btn className="d-full" kind="text" onClick={()=>setPendingTab(null)}>Stay on {tab==='availability'?'Availability':'Pricing'}</Btn>
    </Dialog></div>}
    {demoSaved&&<div role="status"><button type="button" className="d-toast d-availability-preview-toast" onClick={()=>setDemoSaved(false)} aria-label="Dismiss availability saved message"><Glyph name="check"/> Availability saved · Your booked calls stay as they are</button></div>}
  </div>;
}
