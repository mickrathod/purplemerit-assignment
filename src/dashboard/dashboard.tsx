'use client';

import Link from 'next/link';
import { useEffect,useRef,useState } from 'react';
import type { ReactNode } from 'react';
import { Availability } from './availability';
import { CallAsset,CallNotification,CreatorHome,DeclineDialog,ManageBookings,RequestDrawer,SetupBookings } from './booking-views';
import type { CallId,ClockState,Decisions } from './booking-views';
import { initialSettings,requests,upcoming } from './model';
import type { RequestItem,Settings,UpcomingItem } from './model';
import { Btn,Dialog,Glyph } from './ui';
import type { GlyphName } from './ui';
import './calls.css';

type View='setup'|'home'|'overview'|'availability';
type Modal =
  | {type:'request'|'decline';item:RequestItem}
  | {type:'leave';to:View}
  | {type:'details';item:UpcomingItem}
  | {type:'cancel';item?:UpcomingItem}
  | {type:'lobby'|'past'|'brands'};
type Toast={message:string; refund?:RequestItem};
const previews=['booking-intro','bookings','fan-request','decline-request','after-decline','upcoming-menu','join-window','call-live','upcoming-notification','call-started'] as const;
function isCallId(value:unknown):value is CallId {return [...upcoming,...requests].some(({id})=>value===id);}
const STORE='purplemerit.creator-bookings.v1';
const groups: {title:string;items:{label:string;icon:GlyphName;view?:View}[]}[]=[
  {title:'OVERVIEW',items:[{label:'Home',icon:'home',view:'home'},{label:'Bookings',icon:'calendar',view:'setup'},{label:'Messages',icon:'message'},{label:'Analytics',icon:'chart'}]},
  {title:'MAIN',items:[{label:'Brands & Work',icon:'brands'},{label:'DM Automation',icon:'bolt'},{label:'Scheduling Posts',icon:'calendar'}]},
  {title:'MORE',items:[{label:'Wallet & Earnings',icon:'wallet'},{label:'Learn & Earn',icon:'book'}]},
];
function Side({view,navigate,secondary,open,close}:{view:View;navigate:(to:View)=>void;secondary:(item:string)=>void;open:boolean;close:()=>void}) {
  const [profile,setProfile]=useState(false);
  return <aside className={'d-sidebar '+(open?'d-side-open':'')} id="creator-nav" aria-label="Creator navigation">
    <div className="d-wordmark"><i/> Creators.app <Btn className="d-mobile-close" kind="text" icon="close" aria-label="Close navigation" onClick={close}/></div>
    <div className="d-site-block"><small>YOUR WEBSITE</small><a className="d-website" href="/book" target="_blank" rel="noreferrer"><span className="d-avatar">AK</span><span>creators.app/aanya</span><Glyph name="right"/></a></div>
    <nav>
      {groups.map(group=><div className="d-nav-group" key={group.title}><p>{group.title}</p>
        {group.items.map(item=>{
          const active=item.label==='Bookings'&&view!=='home';
          return <button key={item.label} className={active?'active':''} aria-current={active?'page':undefined} type="button" onClick={()=>{
            if(item.view)navigate(item.view);else secondary(item.label);
            close();
          }}><Glyph name={item.icon}/><span>{item.label}</span>{item.label==='Brands & Work'&&<b>3</b>}</button>;
        })}
      </div>)}
    </nav>
    <div className="d-profile-wrap">
      {profile&&<div className="d-profile-menu"><Link href="/">Sign out of demo</Link></div>}
      <button className="d-profile" type="button" onClick={()=>setProfile(!profile)} aria-expanded={profile}>
        <span className="d-avatar">KD</span><span><strong>Karina Dang</strong><small>karinadang.design@gmai</small></span><Glyph name="down"/>
      </button>
    </div>
  </aside>;
}
export function CreatorDashboard() {
  const [view,setView]=useState<View>('setup');
  const [ready,setReady]=useState(false);
  const [preview,setPreview]=useState(false);
  const [previewMenu,setPreviewMenu]=useState(false);
  const [afterDecline,setAfterDecline]=useState(false);
  const [canceled,setCanceled]=useState<CallId[]>([]);
  const [configured,setConfigured]=useState(false);
  const [combined,setCombined]=useState(false);
  const [settings,setSettings]=useState<Settings>(initialSettings);
  const [saved,setSaved]=useState<Settings>(initialSettings);
  const [decisions,setDecisions]=useState<Decisions>({});
  const [filter,setFilter]=useState<'fans'|'brands'>('fans');
  const [clockState,setClock]=useState<ClockState>('soon');
  const [modal,setModal]=useState<Modal|null>(null);
  const [mobile,setMobile]=useState(false);
  const [reminder,setReminder]=useState(true);
  const [toast,setToast]=useState<Toast|null>(null);
  const [busy,setBusy]=useState(false);
  const pending=useRef(false);
  const reminderTimer=useRef<number|null>(null);
  const toastTimer=useRef<number|null>(null);
  const dirty=JSON.stringify(settings)!==JSON.stringify(saved);
  useEffect(()=>{
    let setup=false;
    const search=new URLSearchParams(window.location.search);
    const screen=search.get('screen');
    const requested=search.get('view');
    const availabilityStory=search.get('availability');
    const callStory=!!screen&&previews.some(name=>name===screen);
    const isPreview=callStory||!!availabilityStory;
    setPreview(isPreview);
    if(!isPreview)try{
      const raw=localStorage.getItem(STORE);
      if(raw){
        const data=JSON.parse(raw) as {settings?:Settings; decisions?:Decisions; configured?:boolean;canceled?:unknown};
        if(data.settings?.days?.length===7&&data.settings?.prices){setSettings(data.settings);setSaved(data.settings);}
        if(data.decisions)setDecisions(data.decisions);
        if(Array.isArray(data.canceled))setCanceled(data.canceled.filter(isCallId));
        if(data.configured){setup=true;setConfigured(true);}
      }
    }catch{/* private browsing can disable local storage */}
    if(requested==='overview'||requested==='availability'||requested==='home'||requested==='setup')setView(requested);
    else if(setup)setView('overview');
    if(search.get('pricing')==='1')setCombined(true);
    const clock=search.get('call');
    if(clock==='lobby'||clock==='live')setClock(clock);
    if(availabilityStory==='unsaved-leave'){
      const draft=initialSettings();
      draft.days[0]={...draft.days[0],ranges:[[600,780],[900,1080],[1140,1260]]};
      setSettings(draft);setView('availability');setCombined(true);
      setModal({type:'leave',to:'overview'});
    }
    if(callStory){
      if(screen==='upcoming-notification'||screen==='call-started')setView('home');
      else if(screen==='booking-intro')setView('setup');
      else setView('overview');
      if(screen==='fan-request'||screen==='decline-request')setModal({type:screen==='fan-request'?'request':'decline',item:requests[0]});
      if(screen==='after-decline'){
        setAfterDecline(true);setDecisions({priya:'declined'});setToast({message:refundText(requests[0]),refund:requests[0]});
      }
      if(screen==='upcoming-menu')setPreviewMenu(true);
      if(screen==='join-window')setClock('lobby');
      if(screen==='call-live'||screen==='call-started')setClock('live');
    }
    setReady(true);
    return ()=>{
      if(reminderTimer.current!==null)window.clearTimeout(reminderTimer.current);
      if(toastTimer.current!==null)window.clearTimeout(toastTimer.current);
    };
  },[]);
  useEffect(()=>{
    if(!ready||preview)return;
    try{localStorage.setItem(STORE,JSON.stringify({settings:saved,configured,decisions,canceled}));}catch{/* storage optional */}
  },[ready,preview,saved,configured,decisions,canceled]);
  useEffect(()=>{
    if(!dirty||view!=='availability')return;
    const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue='';};
    window.addEventListener('beforeunload',warn);
    return ()=>window.removeEventListener('beforeunload',warn);
  },[dirty,view]);
  function refundText(item:RequestItem){return 'Request declined · '+item.nick+' is refunded '+item.price;}
  function notify(message:string,refund?:RequestItem){
    setToast({message,refund});
    if(toastTimer.current!==null)window.clearTimeout(toastTimer.current);
    toastTimer.current=window.setTimeout(()=>setToast(null),refund?8000:4200);
  }
  function undoDecline(item:RequestItem){
    setDecisions(previous=>{
      const next={...previous};delete next[item.id];return next;
    });
    setAfterDecline(false);
    notify('Decline undone · Request restored');
  }
  function navigate(target:View){
    const to=target==='setup'&&configured?'overview':target;
    if(view==='availability'&&dirty&&to!==view){setModal({type:'leave',to});return;}
    if(to==='availability')setCombined(view==='overview');
    setView(to);setModal(null);setPreviewMenu(false);
  }
  async function perform(action:string,done:()=>void){
    if(pending.current)return;
    pending.current=true;setBusy(true);
    try{
      const result=await fetch('/api/creator',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({demo:true,action})});
      if(!result.ok)throw Error('Demo unavailable');
      done();
    }catch{notify('Couldn’t complete that action. Please try again.');}
    finally{pending.current=false;setBusy(false);}
  }
  function save(leaveTo?:View,next:Settings=settings,done?:()=>void) {
    if(Object.values(next.prices).some(p=>!p)) {notify('Add a price before saving.');return;}
    void perform('save-settings',()=>{
      setSettings(next);setSaved(next);setConfigured(true);
      if(leaveTo){setModal(null);setView(leaveTo==='setup'?'overview':leaveTo);}
      notify('Availability saved · Your booked calls stay as they are');done?.();
    });
  }
  function decide(item:RequestItem,decision:'accepted'|'declined') {
    void perform(decision==='accepted'?'accept':'decline',()=>{
      setDecisions(prev=>({...prev,[item.id]:decision}));setModal(null);
      if(decision==='accepted'){setAfterDecline(false);notify('Request accepted · Added to upcoming calls');}
      else {setAfterDecline(true);notify(refundText(item),item);}
    });
  }
  function confirmCancellation(item?:UpcomingItem){
    const ids:CallId[]=item?[item.id]:[...upcoming.map(call=>call.id),...requests.filter(call=>decisions[call.id]==='accepted').map(call=>call.id)];
    setCanceled(previous=>Array.from(new Set([...previous,...ids])));
    if(ids.includes('kabir'))setReminder(false);
    setModal(null);setPreviewMenu(false);
    notify(item?'Call with '+item.name+' canceled in this demo.':'All upcoming calls canceled in this demo.');
  }
  function openNotificationCall(){
    if(clockState!=='live')setClock('lobby');
    setReminder(false);setModal({type:'lobby'});
  }
  async function copyLink(){
    try {await navigator.clipboard.writeText(window.location.origin+'/book');notify('Booking link copied');}
    catch{notify('Open the booking page to copy its link.');}
  }
  function remind(){
    void perform('remind-demo',()=>{
      setReminder(false);notify('Reminder set for 5 minutes');
      if(reminderTimer.current!==null)window.clearTimeout(reminderTimer.current);
      reminderTimer.current=window.setTimeout(()=>setReminder(true),300_000);
    });
  }
  function secondary(item:string) {
    if(item==='Brands & Work') {setFilter('brands');navigate('overview');return;}
    notify(item+' isn’t part of this booking demo.');
  }
  let content:ReactNode;
  if(view==='availability')content=<Availability configured={configured} combined={combined} settings={settings} change={setSettings} dirty={dirty} busy={busy} save={(value,done)=>save(undefined,value,done)} discard={()=>setSettings(saved)} back={()=>navigate(configured?'overview':'setup')} copyLink={()=>void copyLink()}/>;
  else if(view==='home')content=<CreatorHome/>;
  else if(view==='overview')content=<ManageBookings decisions={decisions} details={item=>setModal({type:'request',item})} accept={item=>decide(item,'accepted')} decline={item=>setModal({type:'decline',item})}
    callDetails={item=>setModal({type:'details',item})} join={()=>setModal({type:'lobby'})} availability={()=>navigate('availability')}
    copyLink={()=>void copyLink()} past={()=>setModal({type:'past'})} brands={()=>setModal({type:'brands'})} requestFilter={filter} setRequestFilter={setFilter} clockState={clockState}
    canceled={canceled} afterDecline={afterDecline} seedMenu={previewMenu} onCancelCall={item=>setModal({type:'cancel',item})} onCancelAll={()=>setModal({type:'cancel'})} selectedRequest={modal?.type==='request'?modal.item.id:undefined}/>;
  else content=<SetupBookings setup={()=>navigate('availability')}/>;
  const close=()=>{if(!busy)setModal(null);};
  return <div className={'creator-dash d-'+view}>
    <Side view={view} navigate={navigate} secondary={secondary} open={mobile} close={()=>setMobile(false)}/>
    <main className="d-main" id="creator-main">
      <div className="d-mobile-top"><Btn icon="menu" aria-label="Open navigation" aria-controls="creator-nav" aria-expanded={mobile} onClick={()=>setMobile(!mobile)}/><strong>Creators.app</strong></div>
      {content}
    </main>
    {reminder&&!modal&&!canceled.includes('kabir')&&(view==='home'||clockState==='live'&&!preview)&&<CallNotification live={clockState==='live'} onDismiss={()=>setReminder(false)} onRemind={remind} onLobby={openNotificationCall}/>}
    {modal?.type==='request'&&<RequestDrawer item={modal.item} busy={busy} close={close} accept={()=>decide(modal.item,'accepted')} decline={()=>setModal({type:'decline',item:modal.item})}/>}
    {modal?.type==='decline'&&<DeclineDialog item={modal.item} close={close} busy={busy} confirm={()=>decide(modal.item,'declined')}/>}
    {modal?.type==='leave'&&<Dialog title="Save changes to availability?" onClose={close} small close={false}>
      <h2>Save changes to availability?</h2><p className="d-muted">You changed your weekly hours. If you leave now, these changes won’t be saved.</p>
      <div className="d-buttons d-leave-buttons"><Btn disabled={busy} onClick={()=>{setSettings(saved);setModal(null);setView(modal.to);}}>Discard</Btn><Btn kind="dark" disabled={busy} onClick={()=>save(modal.to)}>Save and leave</Btn></div>
      <Btn className="d-full" kind="text" disabled={busy} onClick={close}>Keep editing</Btn>
    </Dialog>}
    {modal?.type==='details'&&<Dialog title={modal.item.name+' call details'} onClose={close} drawer>
      <div className="d-drawer-title"><span className="d-avatar">{modal.item.name[0]}</span><div><h2>{modal.item.name}</h2><p className="d-muted">Upcoming call · {modal.item.format}</p></div></div>
      <div className="d-drawer-details"><div><span className="d-detail-icon"><Glyph name="calendar"/></span><div><small>When</small><strong>{modal.item.date} · {modal.item.time} IST</strong></div></div><div><span className="d-detail-icon"><Glyph name="money"/></span><div><small>Payment</small><strong>{modal.item.price} paid</strong></div></div></div>
      <div className="d-drawer-actions d-buttons"><Btn onClick={close}>Close</Btn>{modal.item.id==='kabir'&&clockState!=='soon'&&<Btn kind="dark" icon="camera" onClick={()=>setModal({type:'lobby'})}>Open lobby</Btn>}</div>
    </Dialog>}
    {modal?.type==='lobby'&&<Dialog title="Kabir Singh’s call lobby" onClose={close}>
      <h2>Call lobby</h2><p className="d-muted">Kabir Singh · Video · 30 min</p><div className="d-lobby"><span className="d-avatar">K</span><p>Demo call preview</p></div>
      <div className="d-buttons"><Btn onClick={close}>Close</Btn><Btn kind="dark" icon="camera" disabled={busy} onClick={()=>void perform('join-demo',()=>{setModal(null);setClock('live');navigate('overview');notify('Joined the demo call. No media connection was opened.');})}>Join call</Btn></div>
    </Dialog>}
    {modal?.type==='cancel'&&<Dialog title={modal.item?'Cancel this call?':'Cancel all upcoming calls?'} onClose={close} small>
      <h2>{modal.item?'Cancel this call?':'Cancel all upcoming calls?'}</h2>
      <p className="d-muted">{modal.item?modal.item.name+' will be removed from your upcoming calls.':'This will remove all upcoming calls from your demo schedule.'} No real calls or payments are affected.</p>
      <div className="d-buttons d-cancel-confirm"><Btn onClick={close}>Keep {modal.item?'call':'calls'}</Btn><Btn kind="danger" onClick={()=>confirmCancellation(modal.item)}>{modal.item?'Cancel call':'Cancel all calls'}</Btn></div>
    </Dialog>}
    {modal?.type==='past'&&<Dialog title="Past calls" onClose={close}>
      <h2>Past calls</h2><p className="d-muted">Your completed calls appear here.</p><div className="d-note">No completed calls in the sample data.</div><div className="d-buttons"><Btn onClick={close}>Close</Btn></div>
    </Dialog>}
    {modal?.type==='brands'&&<Dialog title="Brand calls" onClose={close}>
      <h2>Brand calls</h2><p className="d-muted">Your AI agent spoke with 2 brands.</p><div className="d-note">Zomato · Lenskart</div><div className="d-buttons"><Btn onClick={close}>Close</Btn></div>
    </Dialog>}
    {toast&&!modal&&<div className={'d-toast'+(toast.refund?' d-refund-toast':'')}>
      <div role="status">{toast.refund?<CallAsset name="check"/>:<Glyph name="check"/>} {toast.message}</div>
      {toast.refund&&<button type="button" onClick={()=>toast.refund&&undoDecline(toast.refund)}>Undo</button>}
    </div>}
  </div>;
}
