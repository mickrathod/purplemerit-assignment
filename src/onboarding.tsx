'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { WebsitePreview } from './onboarding-website';
import type { FormEvent, KeyboardEvent, ClipboardEvent, PointerEvent, ReactNode } from 'react';
import { DEMO_EMAIL, DEMO_PASSWORD, DEMO_CODE, isEmail, isMobile, isStrong, isUsername, isTaken, photoIssue } from './auth';
import { Icon } from './graphics';
import { simulate } from './demo-api';
import type { DemoAction } from './demo-api';

type Screen = 'landing' | 'identity' | 'login' | 'signup' | 'reset' | 'inbox' | 'otp' | 'profile' | 'crop' | 'upload-failed' | 'website' | 'login-done';
type Profile = { first: string; last: string; username: string; photo: string };
type Crop = { url: string; image: HTMLImageElement };
const emptyProfile = (): Profile => ({first:'',last:'',username:'',photo:''});
const emptyCode = () => Array<string>(6).fill('');
const sampleMobile = '98765 43210';
const sampleNewEmail = 'new.creator@example.com';
const samplePhoto = '/onboarding-demo-photo.svg';
const dashboardUrl = '/booking?view=home';
const sampleProfile: Profile = {first:'Aanya',last:'Kapoor',username:'aanya',photo:''};
const profileSuggestions = ['aanya.kapoor','aanya.k','itsaanya'];
type Scenario = Partial<{screen:Screen; email:string; mobile:string; mobileMode:boolean; password:string; visible:boolean; code:string; error:string; photoError:string; profile:Profile; suggestions:string[]}>;
const scenarios: Record<string,Scenario> = {
  landing:{screen:'landing'},
  identity:{screen:'identity'},
  'identity-filled':{screen:'identity',email:DEMO_EMAIL},
  'identity-invalid':{screen:'identity',email:'aanya.kapoor',error:'Please enter a valid email address.'},
  phone:{screen:'identity',mobileMode:true},
  'phone-filled':{screen:'identity',mobileMode:true,mobile:sampleMobile},
  login:{screen:'login',email:DEMO_EMAIL},
  'login-filled':{screen:'login',email:DEMO_EMAIL,password:DEMO_PASSWORD},
  'login-invalid':{screen:'login',email:DEMO_EMAIL,password:'WrongPass1!',error:'Incorrect password. Try again or reset it.'},
  signup:{screen:'signup',email:sampleNewEmail},
  'signup-filled':{screen:'signup',email:sampleNewEmail,password:DEMO_PASSWORD},
  'signup-weak':{screen:'signup',email:sampleNewEmail,password:'weak123',visible:true},
  reset:{screen:'reset',email:DEMO_EMAIL},
  inbox:{screen:'inbox',email:DEMO_EMAIL},
  otp:{screen:'otp',mobileMode:true,mobile:sampleMobile},
  'otp-filled':{screen:'otp',mobileMode:true,mobile:sampleMobile,code:'482916'},
  'otp-invalid':{screen:'otp',mobileMode:true,mobile:sampleMobile,code:'482916',error:'That code didn’t match. Try again.'},
  profile:{screen:'profile'},
  'profile-filled':{screen:'profile',profile:sampleProfile},
  'profile-taken':{screen:'profile',profile:sampleProfile,error:'This username is already taken.',suggestions:profileSuggestions},
  'profile-invalid-file':{screen:'profile',profile:sampleProfile,photoError:'Please use a PNG or JPG image.'},
  'profile-file-too-large':{screen:'profile',profile:sampleProfile,photoError:'This file is too large. Please use a PNG or JPG under 5MB.'},
  crop:{screen:'crop',profile:sampleProfile},
  'crop-failed':{screen:'upload-failed',profile:sampleProfile},
  'profile-photo':{screen:'profile',profile:{...sampleProfile,photo:samplePhoto}},
  website:{screen:'website'},
  'login-done':{screen:'login-done',email:DEMO_EMAIL},
};


function Heading({ title, description, style = '' }: {title: string; description: ReactNode; style?: string}) {
  return <><h2 id="screen-title" tabIndex={-1} className={style}>{title}</h2>
    <p className={'subtitle ' + (style.includes('center') ? 'center' : '')}>{description}</p></>;
}
function ErrorLine({ text, id = 'form-error', className = '' }: {text: string; id?: string; className?: string}) {
  return <p role="alert" id={id} className={'error ' + className} hidden={!text}><Icon name="alert" /><span>{text}</span></p>;
}
function NextButton({ children, disabled, style='' }: {children: ReactNode; disabled?: boolean; style?: string}) {
  return <button type="submit" className={'action ' + style} disabled={disabled}>{children}</button>;
}
function Back({onClick}: {onClick: () => void}) {
  return <button type="button" className="back" aria-label="Go back" onClick={onClick}><Icon name="arrow" /></button>;
}
function Account({email,onEdit}: {email: string;onEdit: () => void}) {
  return <div className="account"><span>{email}</span><button type="button" className="quiet" onClick={onEdit}>Edit</button></div>;
}
function Background() {
  return <div className="landing" aria-hidden="true">
    <div className="nav flex items-center justify-between"><span className="nav-logo"/><span>Nav 1　　Nav 2　　Nav 3　　Nav 4</span><span className="nav-join">Join as a Creator</span></div>
    <div className="hero text-center"><p>PLACEHOLDER EYEBROW TEXT</p><h1>Lo-Fi Dummy Headline Goes<br/>Here</h1><p className="hero-copy">This is a placeholder for the page’s supporting text.</p></div>
    <div className="hero-media"/>
  </div>;
}

function Landing({onStart}: {onStart:()=>void}) {
  return <div className="onboard-landing">
    <header className="onboard-landing-header">
      <div className="onboard-landing-logo" aria-label="Creators.app"/>
      <nav aria-label="Main navigation">{['Nav 1','Nav 2','Nav 3','Nav 4'].map(label=><a key={label} href="#landing-content">{label}</a>)}</nav>
      <div className="onboard-landing-account"><button type="button" onClick={onStart}>Sign In</button><button type="button" onClick={onStart}>Join as a Creator</button></div>
    </header>
    <main id="landing-content" className="onboard-landing-hero">
      <p className="onboard-eyebrow">PLACEHOLDER EYEBROW TEXT</p>
      <h1>Lo-Fi Dummy Headline Goes Here</h1>
      <p className="onboard-landing-copy">Placeholder supporting copy for the dummy landing page. This text stands in for real messaging until content is finalized.</p>
      <div className="onboard-landing-cta"><button type="button" onClick={onStart}>Get Started</button><a href="#landing-image">Learn More</a></div>
      <div className="onboard-landing-image" id="landing-image">IMAGE PLACEHOLDER</div>
    </main>
  </div>;
}

function CodeFields({boxes, setBoxes, clearError, invalid}: {
  boxes: string[]; setBoxes: (next: string[])=>void; clearError:()=>void; invalid:boolean;
}) {
  const refs = useRef<Array<HTMLInputElement|null>>([]);
  const update = (index: number, value: string) => {
    const digits=value.replace(/\D/g,'').slice(0,6);
    const start=digits.length===6?0:index;
    const next=boxes.slice();
    if(digits) [...digits].forEach((digit,i)=>{if(start+i<6) next[start+i]=digit;});
    else next[index]='';
    setBoxes(next); clearError();
    if(digits) refs.current[Math.min(start+digits.length,5)]?.focus();
  };
  function key(event: KeyboardEvent<HTMLInputElement>, index: number) {
    if(event.key==='ArrowLeft' || (event.key==='Backspace' && !boxes[index])) refs.current[index-1]?.focus();
    if(event.key==='ArrowRight') refs.current[index+1]?.focus();
  }
  function paste(event: ClipboardEvent<HTMLInputElement>, index: number) {
    event.preventDefault();
    const value=event.clipboardData.getData('text'); if (/\d/.test(value)) update(index,value);
  }
  return <div className="codes grid grid-cols-6">
    {boxes.map((digit,i)=><input className="field" key={i} ref={el=>{refs.current[i]=el;}} value={digit}
      aria-label={'Digit '+(i+1)+' of 6'} inputMode="numeric" autoComplete={i===0?'one-time-code':'off'}
      aria-invalid={invalid} aria-describedby="form-error" onChange={e=>update(i,e.target.value)} onKeyDown={e=>key(e,i)} onPaste={e=>paste(e,i)}/>)}
  </div>;
}

function CropForm({crop,onCancel,onSave}: {crop: Crop; onCancel:()=>void;onSave:(picture:string)=>void}) {
  const [zoom,setZoom]=useState(1);
  const [offset,setOffset]=useState({x:0,y:0});
  const drag = useRef<{x:number;y:number;ox:number;oy:number} | null>(null);
  const bounds=(value:number, scale:number)=>Math.max(-(scale-.74)*50,Math.min((scale-.74)*50,value));
  function start(event: PointerEvent<HTMLDivElement>) {
    drag.current={x:event.clientX,y:event.clientY,ox:offset.x,oy:offset.y};
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function move(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    const {x,y,ox,oy}=drag.current, size=event.currentTarget.getBoundingClientRect().width;
    setOffset({x:bounds(ox+(event.clientX-x)/size*100,zoom),y:bounds(oy+(event.clientY-y)/size*100,zoom)});
  }
  function save() {
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=320;
    const ctx=canvas.getContext('2d');
    if (!ctx) return;
    const stage=320/.74, image=crop.image;
    const factor=stage/Math.min(image.naturalWidth,image.naturalHeight)*zoom;
    const w=image.naturalWidth*factor,h=image.naturalHeight*factor;
    ctx.drawImage(image,(320-w)/2+offset.x/100*stage,(320-h)/2+offset.y/100*stage,w,h);
    onSave(canvas.toDataURL('image/jpeg',.9));
  }
  return <>
    <Heading title="Crop your photo" description="For best results, use a PNG or JPG image at least 300 × 300px." style="center"/>
    <div className="crop-stage crop-preview" onPointerDown={start} onPointerMove={move} onLostPointerCapture={()=>{drag.current=null;}}>
      {/* A local object URL is intentionally used rather than next/image. */}
      <img src={crop.url} alt="Photo preview" style={{transform:'translate('+offset.x+'%, '+offset.y+'%) scale('+zoom+')'}}/>
      <div className="circle" aria-hidden="true"/>
    </div>
    <div className="range flex items-center"><Icon name="image"/>
      <input type="range" min="1" max="3" step="0.01" value={zoom} aria-label="Zoom photo" onChange={event=>{
        const scale=Number(event.target.value);
        setZoom(scale);setOffset({x:bounds(offset.x,scale),y:bounds(offset.y,scale)});
      }}/>
      <Icon name="image"/>
    </div>
    <div className="crop-actions grid"><button type="button" className="action light" onClick={onCancel}>Cancel</button>
      <button type="button" className="action" onClick={save}>Save Photo</button></div>
  </>;
}

export function Onboarding() {
  const router=useRouter();
  const [screen,setScreen]=useState<Screen>('landing');
  const [mobileMode,setMobileMode]=useState(false);
  const [email,setEmail]=useState('');
  const [mobile,setMobile]=useState('');
  const [password,setPassword]=useState('');
  const [visible,setVisible]=useState(false);
  const [error,setError]=useState('');
  const [apiError,setApiError]=useState('');
  const [busy,setBusy]=useState(false);
  const [resent,setResent]=useState(false);
  const [boxes,setBoxes]=useState(emptyCode);
  const [seconds,setSeconds]=useState(30);
  const [until,setUntil]=useState(0);
  const [profile,setProfile]=useState(emptyProfile);
  const [photoError,setPhotoError]=useState('');
  const [suggestions,setSuggestions]=useState<string[]>([]);
  const [crop,setCrop]=useState<Crop|null>(null);
  const input = useRef<HTMLInputElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const pending = useRef(false);
  const section = useRef<HTMLElement>(null);
  const focusTarget=useRef<'heading'|'identity'|null>(null);

  useEffect(()=>{
    let mounted=true;
    function openScenario() {
      const slug=new URLSearchParams(window.location.search).get('screen')??'landing';
      const scenario=Object.hasOwn(scenarios,slug)?scenarios[slug]:scenarios.landing;
      setScreen(scenario.screen??'landing');
      setEmail(scenario.email??'');setMobile(scenario.mobile??'');setMobileMode(!!scenario.mobileMode);
      setPassword(scenario.password??'');setVisible(!!scenario.visible);
      setError(scenario.error??'');setPhotoError(scenario.photoError??'');setApiError('');
      setProfile(scenario.profile??emptyProfile());setSuggestions(scenario.suggestions??[]);
      setBoxes(scenario.code?.split('')??emptyCode());setUntil(Date.now()+30_000);setSeconds(30);
      setCrop(null);
      if(scenario.screen==='crop'){
        const image=new Image();
        image.src=samplePhoto;
        void image.decode().then(()=>{if(mounted)setCrop({url:samplePhoto,image});}).catch(()=>{if(mounted)setScreen('upload-failed');});
      }
    }
    openScenario();
    window.addEventListener('popstate',openScenario);
    return ()=>{mounted=false;window.removeEventListener('popstate',openScenario);};
  },[]);
  useEffect(()=>{
    if(screen==='website')window.scrollTo(0,0);
  },[screen]);
  function go(target: Screen, focus: 'heading'|'identity'='heading') {
    focusTarget.current=focus;
    setError('');setApiError('');setPassword('');setVisible(false);setResent(false);setSuggestions([]);
    setScreen(target);
  }
  useEffect(()=>{
    if(focusTarget.current==='identity') { input.current?.focus(); input.current?.select(); }
    else if(focusTarget.current==='heading') section.current?.querySelector<HTMLElement>('#screen-title')?.focus({preventScroll:true});
    focusTarget.current=null;
  },[screen,mobileMode]);
  useEffect(()=>{
    if(screen!=='otp') return;
    const update=()=>setSeconds(Math.max(0,Math.ceil((until-Date.now())/1000)));
    update();
    const timer=window.setInterval(update,250);
    return ()=>window.clearInterval(timer);
  },[screen,until]);
  useEffect(()=>()=>{if(crop?.url.startsWith('blob:')) URL.revokeObjectURL(crop.url);},[crop]);

  async function perform(action:DemoAction,done:()=>void) {
    if(pending.current) return;
    pending.current=true;setBusy(true);setApiError('');
    try { await simulate(action); done(); }
    catch { setApiError('The demo is unavailable. Please try again.'); }
    finally { pending.current=false;setBusy(false); }
  }
  function beginCode() {setBoxes(emptyCode());setSeconds(30);setUntil(Date.now()+30_000);go('otp');}
  function edit() {setMobileMode(false);go('identity','identity');}
  function submitIdentity(event: FormEvent) {
    event.preventDefault();
    if(mobileMode) {
      if(!isMobile(mobile)) {setError('Please enter a valid 10-digit mobile number.');input.current?.focus();return;}
      void perform('send-code',beginCode);
    } else {
      if(!isEmail(email)) {setError('Please enter a valid email address.');input.current?.focus();return;}
      setEmail(email.trim());go(email.trim().toLowerCase()===DEMO_EMAIL?'login':'signup');
    }
  }
  function submitPassword(event: FormEvent) {
    event.preventDefault();
    if(screen==='signup') {
      if(isStrong(password)) void perform('register',()=>go('profile'));
    } else if(password===DEMO_PASSWORD) {
      void perform('login',()=>router.push(dashboardUrl));
    } else {
      setError('Incorrect password. Try again or reset it.');
      input.current?.focus();
    }
  }
  function submitOtp(event: FormEvent) {
    event.preventDefault();
    const value=boxes.join('');
    if(value===DEMO_CODE) void perform('verify-code',()=>{
      if(mobile.replace(/\D/g,'')===sampleMobile.replace(/\D/g,''))router.push(dashboardUrl);
      else go('profile');
    });
    else if(value.length===6)setError('That code didn’t match. Try again.');
  }
  async function chooseFile(file?: File) {
    if(!file)return;
    const issue=photoIssue(file);
    setPhotoError(issue);
    if(issue)return;
    const url=URL.createObjectURL(file);
    const image=new Image();
    image.src=url;
    try {await image.decode();setCrop({url,image});go('crop');}
    catch {URL.revokeObjectURL(url);go('upload-failed');}
  }
  function stopCrop(photo?: string) {
    if(photo)setProfile(prev=>({...prev,photo}));
    setCrop(null);go('profile');
  }
  function setProfileField(key:'first'|'last'|'username',value:string) {
    setProfile(prev=>({...prev,[key]:value}));
    if(key==='username'){setError('');setSuggestions([]);}
  }
  function submitProfile(event: FormEvent) {
    event.preventDefault();
    const username=profile.username.trim();
    if (photoError || !profile.first.trim() || !profile.last.trim() || !username) return;
    if (!isUsername(username)) {setError('Use 3–30 letters, numbers, dots, or underscores.');input.current?.focus();return;}
    if (isTaken(username)) {
      setError('This username is already taken.');
      setSuggestions(username.toLowerCase()==='aanya'?profileSuggestions:[username+'.creator',username+'01']);
      input.current?.focus();return;
    }
    void perform('profile',()=>go('website'));
  }
  function restart() {
    setMobileMode(false);setEmail('');setMobile('');setProfile(emptyProfile());setPhotoError('');go('landing');
  }
  const signup=screen==='signup';
  const pwMessage=signup && password && !isStrong(password)?'Password must be 8+ characters and include a letter, a number, and a symbol.':error;
  const className=screen==='upload-failed'?'crop':screen==='identity'&&mobileMode?'identity phone-mode':screen;
  const digits=mobile.replace(/\D/g,'');
  const phone='+91 '+digits.slice(0,5)+' '+digits.slice(5);
  let screenView: ReactNode;

  if(screen==='landing')return <Landing onStart={()=>{window.scrollTo(0,0);go('identity','identity');}}/>;
  if(screen==='website')return <WebsitePreview profile={profile} dashboardUrl={dashboardUrl}/>;

  if (screen==='identity') {
    screenView=<>
      <button type="button" className="quiet onboard-dismiss" aria-label="Back to the landing page" onClick={restart}>×</button>
      <div className="logo" aria-hidden="true"/>
      <Heading title="Welcome to Creators.app" description="Please sign in or sign up below." style="center"/>
      <form className="form" onSubmit={submitIdentity} noValidate>
        <div className="row flex items-center justify-between">
          <label htmlFor="identity-input">{mobileMode?'Mobile number':'Email'}</label>
          <button type="button" className="quiet switch" disabled={busy} onClick={()=>{setMobileMode(!mobileMode);setError('');setApiError('');focusTarget.current='identity';}}>
            {mobileMode?<span aria-hidden="true">✉</span>:<Icon name="phone"/>}{mobileMode?'Use Email':'Use Mobile Number'}
          </button>
        </div>
        <input className="field" id="identity-input" ref={input} type={mobileMode?'tel':'email'} autoComplete="off"
          value={mobileMode?mobile:email} placeholder={mobileMode?'+91 00000 00000':'you@email.com'}
          aria-invalid={!!error} aria-describedby="form-error" disabled={busy} onChange={e=>{(mobileMode?setMobile:setEmail)(e.target.value);setError('');}}/>
        <ErrorLine text={error}/><NextButton disabled={busy||!(mobileMode?mobile:email).trim()}>{mobileMode?'Send Code':'Continue with Email'}</NextButton>
      </form>
      {!mobileMode&&<div className="socials grid">
        {(['google','apple'] as const).map(provider=><button type="button" className="social" key={provider} disabled={busy}
          onClick={()=>void perform(provider,()=>go('profile'))}><Icon name={provider}/>Sign in with {provider==='google'?'Google':'Apple'}</button>)}
      </div>}
    </>;
  } else if (screen==='login'||signup) {
    screenView=<>
      <Back onClick={()=>go('identity')}/><Account email={email} onEdit={edit}/>
      <Heading title={signup?'Create a password':'Enter your password'}
        description={signup?'You’re creating a new Creators.app account.':'Welcome back! Enter your password to continue.'}/>
      <form className="form compact" onSubmit={submitPassword} noValidate>
        <div className="password-wrap relative">
          <input id="password-input" ref={input} className="field" type={visible?'text':'password'} autoComplete="off"
            value={password} disabled={busy} onChange={e=>{setPassword(e.target.value);setError('');}}
            aria-label={signup?'Create a password':'Enter your password'} placeholder={signup?'Create a password':'Enter your password'}
            aria-invalid={!!pwMessage} aria-describedby={signup?'password-hint form-error':'form-error'}/>
          <button type="button" className="reveal" onClick={()=>setVisible(!visible)} aria-pressed={visible} aria-label={visible?'Hide password':'Show password'}>
            <Icon name={visible?'eyeOff':'eye'}/>
          </button>
        </div>
        <ErrorLine text={pwMessage}/>
        {signup?<p className="hint" id="password-hint" hidden={!!pwMessage}>Use 8+ characters with a mix of letters, numbers &amp; symbols.</p>
          :<button type="button" className="quiet forgot" disabled={busy} onClick={()=>go('reset')}>Forgot password?</button>}
        <NextButton disabled={busy || (signup?!isStrong(password):!password)}>{signup?'Create Account':'Log In'}</NextButton>
      </form>
    </>;
  } else if (screen==='reset') {
    screenView=<>
      <Back onClick={()=>go('login')}/><Account email={email} onEdit={edit}/>
      <Heading title="Reset your password" description="We'll send a reset link to the email above."/>
      <button type="button" className="action" disabled={busy} onClick={()=>void perform('reset',()=>go('inbox'))}>Send Reset Link</button>
    </>;
  } else if (screen==='inbox') {
    screenView=<>
      <Back onClick={()=>go('login')}/><Account email={email} onEdit={edit}/>
      <Heading title="Check your inbox" description={<>We’ve sent a password reset link to {email}.</>}/>
      <button type="button" className="action" onClick={()=>go('login')}>Back to Log In</button>
      <p className="hint" aria-live="polite">{resent?'Demo reset link simulated again.':<>Didn’t get it? <button type="button" className="quiet" disabled={busy} onClick={()=>void perform('reset',()=>setResent(true))}>Resend link</button></>}</p>
    </>;
  } else if (screen==='otp') {
    screenView=<>
      <Back onClick={()=>go('identity')}/><Heading title="Enter verification code" description={<>We sent a 6-digit code to {phone}.</>}/>
      <form className="form compact" onSubmit={submitOtp} noValidate>
        <CodeFields boxes={boxes} setBoxes={setBoxes} clearError={()=>setError('')} invalid={!!error}/>
        <ErrorLine text={error}/>
        <p className="hint resend">Didn’t get a code? <button type="button" className="quiet" disabled={busy||seconds>0}
          onClick={()=>void perform('send-code',beginCode)}>{seconds?'Resend in 00:'+String(seconds).padStart(2,'0'):'Resend code'}</button></p>
        <NextButton disabled={busy||boxes.some(x=>!x)}>Verify</NextButton>
      </form>
    </>;
  } else if (screen==='profile') {
    screenView=<>
      <Heading title="Complete your profile" description="This is how fans will see you." style="center big"/>
      <div className="avatar-wrap grid place-items-center">
        <button type="button" className={'avatar '+(photoError?'bad':'')} onClick={()=>fileInput.current?.click()} aria-label={profile.photo?'Edit profile photo':'Add profile photo'}>
          {profile.photo?<img src={profile.photo} alt=""/>:<><Icon name="user"/><span className="plus" aria-hidden="true">+</span></>}
        </button>
        {profile.photo&&<button type="button" className="quiet replace" onClick={()=>fileInput.current?.click()}>Replace Photo</button>}
      </div>
      <ErrorLine text={photoError} id="photo-error" className="photo-error"/>
      <form onSubmit={submitProfile} className="profile-form" noValidate>
        <div className="names grid grid-cols-2">
          <div><label htmlFor="first">First Name</label><input id="first" className="field" placeholder="First name" maxLength={30} autoComplete="given-name" value={profile.first} onChange={e=>setProfileField('first',e.target.value)}/></div>
          <div><label htmlFor="last">Last Name</label><input id="last" className="field" placeholder="Last name" maxLength={30} autoComplete="family-name" value={profile.last} onChange={e=>setProfileField('last',e.target.value)}/></div>
        </div>
        <div className="username-field">
          <label htmlFor="username">Username</label>
          <input id="username" ref={input} className="field" placeholder="Choose a username" maxLength={30} autoComplete="off" value={profile.username}
            aria-invalid={!!error} aria-describedby="form-error" onChange={e=>setProfileField('username',e.target.value)}/>
          <ErrorLine text={error}/>
          {!!suggestions.length&&<div className="suggestions">Try: {suggestions.map(s=><button type="button" key={s} onClick={()=>{setProfileField('username',s);input.current?.focus();}}>{s}</button>)}</div>}
        </div>
        <p className="preview-link">creators.app/{profile.username.trim()||'username'}</p>
        <NextButton disabled={busy||!profile.first.trim()||!profile.last.trim()||!profile.username.trim()||!!photoError}
          style={(profile.photo?'accent ':'')+(photoError?'has-photo-error':'')}>Continue</NextButton>
      </form>
    </>;
  } else if (screen==='crop') {
    screenView=crop?<CropForm crop={crop} onCancel={()=>stopCrop()} onSave={stopCrop}/>:<Heading title="Loading photo…" description="Preparing the crop preview." style="center"/>;
  } else if (screen==='upload-failed') {
    screenView=<>
      <Heading title="Upload failed" description="Check your connection and try again." style="center"/>
      <div className="crop-stage"><div className="center"><span className="failed-icon"><Icon name="alert"/></span><p>Upload failed</p></div></div>
      <div className="crop-actions"><button type="button" className="action light" onClick={()=>stopCrop()}>Cancel</button>
      <button type="button" className="action" onClick={()=>{go('profile');fileInput.current?.click();}}>Try Again</button></div>
    </>;
  } else {
    screenView=<>
      <Heading title="You’re logged in" description="Welcome back, Aanya." style="center"/>
      <Link className="action" href="/booking">Continue to booking</Link>
      <button type="button" className="action light" onClick={restart}>Back to start</button>
    </>;
  }

  return <div className="onboarding relative min-h-svh" data-screen={screen}>
    <Background/>
    <main id="app" className="grid place-items-center">
      <section ref={section} className={'card '+className+(screen==='identity'&&error?' has-error':'')} aria-labelledby="screen-title" aria-busy={busy}>
        {screenView}
        <ErrorLine text={apiError} id="api-error" className="inline-api-error"/>
      </section>
      <input type="file" ref={fileInput} id="photo" accept="image/png,image/jpeg" hidden
        onChange={e=>{const file=e.target.files?.[0];e.target.value='';void chooseFile(file);}}/>
    </main>
    <aside className="demo-note">Frontend demo · Use sample details only · No email or SMS is sent</aside>
  </div>;
}
