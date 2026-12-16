'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { CSSProperties } from 'react';
import { Icon } from './graphics';

type Profile = { first: string; last: string; username: string; photo: string };
const colors = [
  ['Purple','#592eff'],['Charcoal','#121216'],['Orange','#ff4c00'],['Red','#ee251b'],
] as const;
const fonts = [
  ['Geist','Geist Preview'],['Figtree','Figtree Preview'],['DM Sans','DM Sans Preview'],['Urbanist','Urbanist Preview'],
] as const;
const filters = ['All','Members Only','Public'] as const;
const highlights = ['Yoga','Recipes','Studio','Q&A','Travel','Tips'];
const footerBenefits = ['Post exclusive content for your subscribers','Sell memberships & one-off unlocks','Replace every other bio link with this one'];

function MediaPattern({large=false}:{large?:boolean}){
  return <div className={'wp-media-pattern'+(large?' wp-media-7':'')} aria-hidden="true">
    {Array.from({length:large?5:3},(_,index)=><div key={index}>{large&&index===4?<strong>+3</strong>:<Icon name="image"/>}</div>)}
  </div>;
}

export function WebsitePreview({profile,dashboardUrl}:{profile:Profile;dashboardUrl:string}){
  const [color,setColor]=useState(0);
  const [font,setFont]=useState(0);
  const [filter,setFilter]=useState<(typeof filters)[number]>('All');
  const [section,setSection]=useState<'Home'|'Exclusive'>('Home');
  const displayName=[profile.first.trim(),profile.last.trim()].filter(Boolean).join(' ')||'Maya Chen';
  const vanity=profile.username.trim()||'aanya';
  const sampleDisplay= !profile.first.trim()&&!profile.last.trim();
  const isPublic=section==='Home'&&filter!=='Members Only';
  const isMember=section==='Exclusive'||filter!=='Public';
  const designStyle={'--wp-accent':colors[color][1],'--wp-font':`"${fonts[font][1]}", "Inter Variable", sans-serif`} as CSSProperties;
  function finish(){
    try{localStorage.setItem('creators-demo-site-v1',JSON.stringify({color:colors[color][0],font:fonts[font][0],username:vanity}));}catch{/* private browsing may disable storage */}
  }
  return <main className="website-preview" data-screen="website" style={designStyle}>
    <header className="wp-heading">
      <h1>Here&apos;s your website</h1>
      <p>Preview and customize the look — you can always change this later.</p>
    </header>
    <div className="wp-layout">
      <div className="wp-browser">
        <div className="wp-browser-bar"><span aria-hidden="true"/><span aria-hidden="true"/><span aria-hidden="true"/><div>creators.app/{vanity}</div></div>
        <div className="wp-site" aria-label="Creator website live preview" tabIndex={0}>
          <div className="wp-site-nav">
            <div>{(['Home','Exclusive'] as const).map(label=><button type="button" key={label} onClick={()=>{setSection(label);setFilter('All');}} aria-pressed={section===label}>{label}</button>)}</div>
            <div><span>Log In</span><span className="wp-mini-action">Join</span><span aria-hidden="true">➤</span></div>
          </div>
          <div className="wp-columns">
            <section aria-label="Creator profile" className="wp-left-column">
              <div className="wp-profile">
                <div className="wp-cover">{profile.photo&&<img src={profile.photo} alt=""/>}</div>
                <div className="wp-profile-info">
                  <div className="wp-profile-avatar">{profile.photo?<img src={profile.photo} alt=""/>:<Icon name="user"/>}</div>
                  <strong>{displayName} <span aria-label="Verified">✓</span></strong>
                  <p>{sampleDisplay?'Yoga teacher & wellness coach · slow living advocate. Sharing what’s helping me build a life that feels good, one mindful step at a time.':'Creator · Explore my latest posts, events, and memberships.'}</p>
                  <div><span className="wp-mini-action">Send Enquiry</span><span className="wp-mini-outline">Connect ⌄</span></div>
                </div>
              </div>
              <div className="wp-highlights">
                <strong>Highlights</strong><ul>{highlights.map(label=><li key={label}><span/>{label}</li>)}</ul>
              </div>
            </section>
            <section aria-label="Creator posts" className="wp-feed">
              {section==='Home'&&<div className="wp-filters" aria-label="Post visibility">{filters.map(label=><button key={label} type="button" aria-pressed={filter===label} onClick={()=>setFilter(label)}>{label}</button>)}</div>}
              <strong>{section==='Exclusive'?'Exclusive posts':'Recent'}</strong>
              {isPublic&&<>
                <article><small>♧ Pinned · 1h ago</small><MediaPattern large/><p>Sunday market haul + what&apos;s in my studio bag this week</p></article>
                <article><small>2h ago</small><p>Three things I wish someone told me before my first year of teaching yoga: your body will not look like your students’ bodies, rest is a practice not a reward, and the...</p><b>see more</b></article>
                <article><small>5h ago</small><MediaPattern/><p>Studio shoot</p></article>
              </>}
              {isMember&&<>
                <article><small>10h ago · Members</small><MediaPattern/><p>Behind the scenes prepping for next month’s workshop.</p></article>
                <article><small>2 days ago · Members</small><p>Zone 2 cardio this week — who’s in?</p></article>
              </>}
            </section>
            <aside aria-label="Events and memberships" className="wp-right-column">
              <div className="wp-event"><small>UPCOMING EVENT</small><div/><strong>Live Q&amp;A: Building a Slow Morning Routine</strong><span>Set Reminder</span></div>
              <span className="wp-event-page" aria-hidden="true">━••</span>
              <header><b>Subscriptions</b><b>View all ›</b></header>
              {(['Community','Inner Circle'] as const).map((label,i)=><div className="wp-subscription" key={label}>
                <span>{label}</span><strong>{i?'₹599':'₹199'}<small> /mo</small></strong><p>{i?'Everything + 1:1 access':'Community posts & Lives'}</p><span className="wp-mini-action">Subscribe</span>
              </div>)}
            </aside>
          </div>
        </div>
      </div>
      <div className="wp-settings">
        <section className="wp-panel" aria-labelledby="customization-title">
          <h2 id="customization-title">Make it yours</h2>
          <p>Pick a look for your site. You can change this anytime.</p>
          <fieldset>
            <legend>Color</legend>
            <div className="wp-colors">{colors.map(([label,value],index)=><label key={label}><input type="radio" name="website-color" value={label} checked={color===index} onChange={()=>setColor(index)}/><span className="wp-swatch" style={{backgroundColor:value}}/>{label}</label>)}</div>
          </fieldset>
          <fieldset className="wp-fonts">
            <legend>Font</legend>
            {fonts.map(([label,face],index)=><label key={label}><input type="radio" name="website-font" value={label} checked={font===index} onChange={()=>setFont(index)}/><span className="wp-font-option"><span style={{fontFamily:`"${face}",sans-serif`}}>Aa</span>{label}</span></label>)}
          </fieldset>
        </section>
        <aside className="wp-panel wp-benefits"><ul>{footerBenefits.map((label,index)=><li key={label}>{index===0?<Icon name="image"/>:<span className="wp-benefit-symbol" aria-hidden="true">{index===1?'▤':'↗'}</span>}{label}</li>)}</ul></aside>
      </div>
      <footer className="wp-footer">
        <Link className="wp-complete" href={dashboardUrl} onClick={finish}>Complete Building the Website</Link>
        <Link className="wp-skip" href={dashboardUrl}>Skip to Dashboard</Link>
      </footer>
    </div>
  </main>;
}
