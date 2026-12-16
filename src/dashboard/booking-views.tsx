'use client';
import {useEffect,useRef,useState} from 'react';
import type {FormEvent} from 'react';
import {requests,upcoming} from './model';
import type {RequestItem,UpcomingItem} from './model';
import {Btn,Check,Dialog,Glyph} from './ui';

export type CallStatus='accepted'|'declined';
export type Decisions=Partial<Record<RequestItem['id'],CallStatus>>;
export type ClockState='soon'|'lobby'|'live';
export type CallId=UpcomingItem['id']|RequestItem['id'];

export function CallAsset({name,size=16}:{name:'bell'|'calendar'|'wallet'|'check'|'live-dot'|'join-camera';size?:number}) {
  return <img src={'/assets/calls/'+name+'.svg'} width={size} height={size} alt="" className={'d-call-asset d-asset-'+name}/>;
}

export function SetupBookings({setup}:{setup:()=>void}) {
  return <div className="d-setup">
    <div className="d-page-heading"><div><h1>Bookings</h1><p>Get booked for 1:1 calls by fans and brands.</p></div></div>
    <section className="d-setup-hero">
      <div className="d-hero-content"><p>BOOKINGS · 1:1 CALLS</p><h2>Get paid for your time,<br/>and let brands come to you</h2>
        <div>Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and prices — and approve every request.</div>
        <Btn icon="external" onClick={setup}>Set up bookings</Btn><small>Takes about 3 minutes. Nothing goes live until you share your link.</small>
      </div>
      <div className="d-hero-rings" aria-hidden="true"><i/><i/><i/></div>
      <div className="d-hero-card" aria-hidden="true"><span className="d-avatar">P</span><div><strong>Priya Sharma</strong><small>Video · 30 min · Thu 4:00 PM</small></div><strong>₹1,500</strong><span>Decline</span><span>Accept</span></div>
      <div className="d-hero-float" aria-hidden="true"><Glyph name="brands"/>Nike wants a collab call</div>
    </section>
    <section className="d-onboard">
      <header><strong>GET STARTED · 2 STEPS + 2 OPTIONAL</strong><span><i/><i/> 0 of 2 done</span></header>
      <div className="d-onboard-grid">
        <div><b>1</b><h2>Set your hours &amp; prices</h2><p>Pick when people can book you and what each call costs — all on one page.</p><Btn kind="dark" icon="calendar" onClick={setup}>Set hours &amp; prices</Btn></div>
        <div><b>2</b><h2>Let AI take brand calls <small>Optional</small></h2><p>Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.</p></div>
      </div>
    </section>
  </div>;
}

export function CreatorHome() {
  return <div className="d-home">
    <h1>Good afternoon, Aanya</h1><p className="d-muted">Here’s what’s happening with your page today.</p>
    <div className="d-home-stats" aria-hidden="true">{[1,2,3,4].map(n=><div className="d-panel" key={n}><i/><i/></div>)}</div>
    <div className="d-home-grid" aria-hidden="true">{[1,2].map(n=><div className="d-panel" key={n}>{[1,2,3,4,5,6].map(i=><i key={i}/>)}</div>)}</div>
  </div>;
}

export function CallNotification({live,onDismiss,onRemind,onLobby}:{live:boolean;onDismiss:()=>void;onRemind:()=>void;onLobby:()=>void}) {
  return <aside className={'d-reminder d-call-notification'+(live?' d-started-notification':'')} aria-label="Call notification">
    <Btn className="d-close" kind="text" icon="close" aria-label="Dismiss notification" onClick={onDismiss}/>
    <div role="status"><span className="d-avatar">K</span><div>
      <small>{live?<><CallAsset name="live-dot" size={8}/> LIVE NOW</>:'STARTS IN 10 MIN'}</small>
      <strong>{live?'Kabir is waiting — your call has started':'Your call with Kabir is coming up'}</strong><p>Kabir Singh · Video · 30 min</p>
    </div></div>
    <div className="d-buttons">
      <Btn onClick={live?onDismiss:onRemind}>{live?'Dismiss':'Remind me in 5 min'}</Btn>
      <Btn kind={live?'danger':'dark'} icon={live?undefined:'camera'} onClick={onLobby}>{live?<><CallAsset name="join-camera" size={14}/> Join now</>:'Open lobby'}</Btn>
    </div>
  </aside>;
}

function AfterDeclineStats({remaining,upcomingCount,hasKabir}:{remaining:number;upcomingCount:number;hasKabir:boolean}) {
  return <div className="d-decline-metrics">
    <section className="d-panel"><h2><CallAsset name="bell"/> Needs your response</h2><strong>{String(remaining+2).padStart(2,'0')}</strong><small>{remaining} from fans · 2 from brands</small></section>
    <section className="d-panel"><h2><CallAsset name="calendar"/> Upcoming this week</h2><strong>{String(upcomingCount+2).padStart(2,'0')}</strong><small>{hasKabir?'Next: Today, 4:00 PM':upcomingCount?'See upcoming calls':'No calls on your calendar'}</small></section>
    <section className="d-panel"><h2><CallAsset name="wallet"/> Earned from calls · Oct</h2><strong>₹24,300</strong><small>+18% vs September</small></section>
  </div>;
}

export function ManageBookings({decisions,details,accept,decline,callDetails,join,availability,copyLink,past,brands,requestFilter,setRequestFilter,clockState,selectedRequest,canceled,onCancelCall,onCancelAll,seedMenu,afterDecline}:{
  decisions:Decisions;details:(r:RequestItem)=>void;accept:(r:RequestItem)=>void;decline:(r:RequestItem)=>void;
  callDetails:(r:UpcomingItem)=>void;join:()=>void;availability:()=>void;copyLink:()=>void;past:()=>void;brands:()=>void;
  requestFilter:'fans'|'brands';setRequestFilter:(s:'fans'|'brands')=>void;clockState:ClockState;selectedRequest?:string;
  canceled:CallId[]; onCancelCall:(call:UpcomingItem)=>void; onCancelAll:()=>void; seedMenu?:boolean; afterDecline?:boolean;
}) {
  const showStats=clockState==='lobby'||clockState==='live'||!!afterDecline;
  const remaining=requests.filter(q=>!decisions[q.id]);
  const accepted=requests.filter(q=>decisions[q.id]==='accepted'&&!canceled.includes(q.id));
  const existing=upcoming.filter(q=>!canceled.includes(q.id));
  const totalUpcoming=existing.length+accepted.length;
  const hasKabir=existing.some(q=>q.id==='kabir');
  const live=clockState==='live';
  const canJoin=clockState!=='soon';
  const [menu,setMenu]=useState<UpcomingItem['id']|null>(seedMenu?'kabir':null);
  const moreRef=useRef<HTMLButtonElement|null>(null);
  const [menuSeeded,setMenuSeeded]=useState(!!seedMenu);
  useEffect(()=>{if(seedMenu){setMenu('kabir');setMenuSeeded(true);}},[seedMenu]);
  useEffect(()=>{
    if(!menu)return;
    const away=(event:PointerEvent)=>{if(event.target instanceof Element&&!event.target.closest('.d-upcoming-menu-anchor,.d-cancel-all'))setMenu(null);};
    const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'){setMenu(null);moreRef.current?.focus();}};
    document.addEventListener('pointerdown',away);document.addEventListener('keydown',escape);
    return ()=>{document.removeEventListener('pointerdown',away);document.removeEventListener('keydown',escape);};
  },[menu]);
  return <div className={'d-manage '+(showStats?'d-with-stats ':'')+(afterDecline?'d-after-decline ':'')+(seedMenu?'d-more-preview':'')}>
    <div className="d-page-heading">
      <div><h1>Bookings</h1><p>Manage 1:1 call requests from fans and brands, and your upcoming calls.</p></div>
      <div className="d-heading-actions"><Btn icon="calendar" onClick={availability}>Manage availability &amp; Pricing</Btn>{!showStats&&!seedMenu&&<Btn kind="dark" icon="brands" onClick={brands}>Schedule a brand call</Btn>}</div>
    </div>
    {showStats&&<div className="d-stats">{['Total live streams','Total video calls','Total audio calls','Total bookings'].map(label=><div className="d-panel" key={label}><div><Glyph name="camera"/><span>{label}<strong>1,000</strong></span></div><p><b><Glyph name="tick"/> +12</b> from last week</p></div>)}</div>}
    <div className="d-manage-grid">
      <div>
        <div className="d-filter-row">{!showStats&&!seedMenu&&<div className="d-tabs" role="group" aria-label="Booking request type">
          <Btn kind={requestFilter==='brands'?'dark':'text'} aria-pressed={requestFilter==='brands'} onClick={()=>setRequestFilter('brands')}>Brands</Btn>
          <Btn kind={requestFilter==='fans'?'dark':'text'} aria-pressed={requestFilter==='fans'} onClick={()=>setRequestFilter('fans')}>Fans</Btn>
        </div>}<Btn kind="text" onClick={past}>Past calls <Glyph name="right"/></Btn></div>
        <div className="d-list-label"><strong>NEEDS YOUR RESPONSE <span>{requestFilter==='fans'?remaining.length:0}</span></strong><small>Unanswered requests expire after 48h, or 2h before the call</small></div>
        {requestFilter==='fans'&&remaining.map(r=><article key={r.id} className={"d-panel d-request "+(r.id===selectedRequest?"selected":"")}>
          <div className="d-request-top">
            <div className="d-request-person"><span className="d-avatar">{r.name[0]}</span><div><strong>{r.name}</strong><small className="d-tag"><Glyph name={r.format==='Video'?'camera':'phone'}/>{r.format} · {r.minutes} min</small><p>{r.handle} · {r.history}</p></div></div>
            <div className="d-request-pay"><strong>{r.price}</strong><span className="d-pill d-warn"><Glyph name="clock"/>Respond in {r.expiry}</span></div>
          </div>
          <p className="d-request-date"><Glyph name="calendar"/>{r.date}</p>
          {(!showStats||afterDecline)&&<>{r.note&&<p className="d-request-note"><Glyph name="clock"/>{r.note}</p>}{!seedMenu&&<p className="d-request-quote">“{r.message}”</p>}</>}
          <div className="d-request-foot"><Btn kind="text" aria-label={'View details for '+r.name} onClick={()=>details(r)}>View details <Glyph name="right"/></Btn>
            <div className="d-buttons"><Btn aria-label={'Decline '+r.name} onClick={()=>decline(r)}>Decline</Btn><Btn kind="dark" aria-label={'Accept '+r.name} onClick={()=>accept(r)}>Accept</Btn></div></div>
        </article>)}
        {(requestFilter==='brands'||!remaining.length)&&<div className="d-panel d-empty">{requestFilter==='brands'?'No brand requests need a response.':'You’re all caught up.'}</div>}
        <div className="d-list-label d-upcoming-label"><strong>UPCOMING <span>{totalUpcoming}</span></strong></div>
        <div className="d-panel d-upcoming">
          {existing.map(r=><div className="d-upcoming-row" key={r.id}><div className={'d-date-tag '+(r.id==='kabir'?'today':'')}><small>{r.badge}</small><strong>{r.day}</strong></div><span className="d-avatar">{r.name[0]}</span><div className="d-call-line"><strong>{r.name}</strong><small><Glyph name={r.format==='Video'?'camera':'phone'}/>{r.time} · {r.format} · {r.minutes} min · {r.price}</small></div>
            {r.id==='kabir'&&<span className={'d-call-status d-pill '+(live?'d-live':canJoin?'d-green':'')}><Glyph name="clock"/>{live?'Live':canJoin?'Starts in 8 min':'Starts in 2h 15m'}</span>}
            {r.id==='kabir'&&canJoin?<Btn kind={live?'danger':'dark'} icon="camera" onClick={join}>{live?'Join now':'Join'}</Btn>:r.id!=='kabir'&&<Btn onClick={()=>callDetails(r)}>Details</Btn>}
            <div className="d-upcoming-menu-anchor">
              <Btn kind="text" icon="more" aria-label={'More actions for '+r.name} aria-expanded={menu===r.id} onClick={event=>{moreRef.current=event.currentTarget;setMenuSeeded(false);setMenu(menu===r.id?null:r.id);}}/>
              {menu===r.id&&!menuSeeded&&<div className="d-upcoming-menu" role="group" aria-label={r.name+' call actions'}>
                <Btn kind="text" onClick={()=>{setMenu(null);callDetails(r);}}>View details</Btn>
                <Btn kind="text" className="d-menu-danger" onClick={()=>{setMenu(null);onCancelCall(r);}}>Cancel call</Btn>
              </div>}
            </div>
          </div>)}
          {accepted.map(r=><div className="d-upcoming-row" key={r.id}><div className="d-date-tag"><small>OCT</small><strong>{r.id==='priya'?'8':'9'}</strong></div><span className="d-avatar">{r.name[0]}</span>
            <div className="d-call-line"><strong>{r.name}</strong><small>{r.date} · {r.format} · {r.price}</small></div><span className="d-pill d-green">Accepted</span></div>)}
          {totalUpcoming===0&&<p className="d-upcoming-empty">You have no upcoming calls.</p>}
        </div>
        {menu&&totalUpcoming>0&&<div className="d-cancel-all"><Btn kind="danger" onClick={()=>{setMenu(null);onCancelAll();}}>Cancel all upcoming calls</Btn></div>}
      </div>
      <aside className="d-side-stack d-manage-side">
        {afterDecline&&<AfterDeclineStats remaining={remaining.length} upcomingCount={totalUpcoming} hasKabir={hasKabir}/>}
        {hasKabir&&<section className="d-next">
          <header><span className="d-pill">{live?'Live now':'Next call'}</span><small>{live?'Started 2 min ago':canJoin?'In 8 min':'In 2h 15m'}</small></header>
          <div className="d-next-person"><span className="d-avatar">K</span><div><strong>Kabir Singh</strong><small>Today · 4:00 PM · Video · 30 min</small></div></div>
          <Btn kind={live?'danger':'light'} className="d-full" disabled={!canJoin} onClick={join}>{live?'Join now':canJoin?'Join call':'Opens at 3:50 PM'}</Btn>
          <p>{live?'Kabir is waiting for you.':canJoin?'Check your camera and mic in the lobby before Kabir joins.':'You can join 10 minutes before the call.'}</p>
        </section>}
        <div className="d-panel d-ai"><Glyph name="sparkle"/><strong>Your AI agent spoke with 2 brands — Zomato and Lenskart</strong><Btn kind="text" onClick={brands}>View all <Glyph name="right"/></Btn></div>
        {!showStats&&!seedMenu&&<section className="d-panel d-share"><h2>Your booking link</h2><p className="d-muted">One link for everyone — bio, stories, emails, media kit. Fans and brands book from the same hours and tell us who they are when booking.</p>
          <div className="d-share-field"><Glyph name="link"/><strong>creator.link/aisha</strong><Btn onClick={copyLink}>Copy</Btn></div>
          <a href="/book" target="_blank" rel="noreferrer" className="d-preview"><Glyph name="external"/>Preview booking page</a>
        </section>}
      </aside>
    </div>
  </div>;
}

export function RequestDrawer({item,close,accept,decline,busy}:{item:RequestItem;close:()=>void;accept:()=>void;decline:()=>void;busy:boolean}) {
  return <Dialog title={item.name+' booking request'} onClose={close} drawer>
    <div className="d-drawer-title"><span className="d-avatar">{item.name[0]}</span><div><h2>{item.name}</h2><p className="d-muted">{item.handle} · {item.since}</p><p><span className="d-pill">{item.history}</span> <span className="d-pill d-warn"><Glyph name="clock"/>Respond in {item.expiry}</span></p></div></div>
    <div className="d-drawer-details">
      {([
        [item.format==='Video'?'camera':'phone','Call',item.format+' call · '+item.minutes+' min',''],
        ['calendar','When',item.date+' IST',item.note],
        ['wallet','Payment',item.price+' paid','Held safely until you accept. Refunded automatically if you decline.'],
      ] as const).map(([icon,label,value,desc])=><div key={label}><span className="d-detail-icon"><Glyph name={icon}/></span><div><small>{label}</small><strong>{value}</strong>{desc&&<p>{desc}</p>}</div></div>)}
    </div>
    <div className="d-note d-drawer-message"><strong>Message from {item.nick}</strong><p>“{item.message}{item.id==='priya'?' I’d love tips on building a morning habit.':''}”</p></div>
    <div className="d-drawer-actions d-buttons"><Btn kind="outline-red" onClick={decline} disabled={busy}>Decline</Btn><Btn kind="dark" onClick={accept} disabled={busy}>Accept</Btn></div>
  </Dialog>;
}

export function DeclineDialog({item,close,confirm,busy}:{item:RequestItem;close:()=>void;confirm:()=>void;busy:boolean}) {
  const reasons=["I’m not available then","Not something I offer","Fully booked this week","Other"];
  const [reason,setReason]=useState(reasons[0]);
  const [message,setMessage]=useState('');
  const [sendLink,setSendLink]=useState(true);
  const submit=(event:FormEvent)=>{event.preventDefault();if(!busy)confirm();};
  return <Dialog title={'Decline '+item.nick+'’s request?'} onClose={close}>
    <h2>Decline {item.nick}’s request?</h2><p className="d-muted">{item.date} · {item.format} · {item.minutes} min · {item.price}</p>
    <form onSubmit={submit} className="d-decline-form">
      <strong>Reason</strong><div className="d-reasons">{reasons.map(value=><Btn kind={value===reason?'dark':'light'} aria-pressed={value===reason} key={value} onClick={()=>setReason(value)}>{value}</Btn>)}</div>
      <label htmlFor="decline-note">Message for {item.nick} <small>(optional)</small></label><p className="d-muted">{item.nick} will see this. A short note on why helps.</p>
      <div className="d-textarea"><textarea id="decline-note" maxLength={300} value={message} onChange={e=>setMessage(e.target.value)} placeholder={'e.g. “So sorry '+item.nick+', I’m travelling that day — would love to chat another time!”'}/><small>{message.length} / 300</small></div>
      <div className="d-decline-link"><Check label="Send my booking link" checked={sendLink} onChange={()=>setSendLink(v=>!v)}/><span>Send my booking link so {item.nick} can pick another time<small>They’ll see your open times for the next 30 days.</small></span></div>
      <div className="d-note"><Glyph name="wallet"/> {item.nick} gets their {item.price} back automatically. The slot opens up for others.</div>
      <div className="d-buttons"><Btn onClick={close} disabled={busy}>Cancel</Btn><Btn type="submit" kind="danger" disabled={busy}>Decline request</Btn></div>
    </form>
  </Dialog>;
}
