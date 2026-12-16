'use client';
import { useEffect,useRef } from 'react';
import type { ButtonHTMLAttributes,ReactNode } from 'react';
const paths={
  home:'M3 11l9-8 9 8v10h-6v-6H9v6H3z',
  calendar:'M5 5h14a2 2 0 0 1 2 2v13H3V7a2 2 0 0 1 2-2Zm2-3v6m10-6v6M3 10h18m-13 4h2m4 0h2',
  message:'M21 11a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5Z',
  chart:'M4 20h17M7 17v-5m5 5V8m5 9V4',
  brands:'m3 10 4-4 4 2 4-2 6 5-4 6-5 3-4-3-4-3Zm5-1 4 4 2-2 5 4',
  bolt:'m13 2-9 12h7l-1 8 10-12h-7z',
  wallet:'M3 6h16v13H3zm16 4h3v6h-6v-6z',
  book:'M3 5h7l2 2 2-2h7v14h-7l-2 2-2-2H3zm9 2v14',
  globe:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 0c-6 4-6 14 0 18m0-18c6 4 6 14 0 18M3 12h18',
  right:'m9 5 7 7-7 7',down:'m5 9 7 7 7-7',left:'m12 4-8 8 8 8m-8-8h16',
  external:'M5 19 19 5M8 5h11v11', plus:'M12 5v14M5 12h14',check:'m4 12 5 5L20 6',
  close:'m5 5 14 14M19 5 5 19', camera:'M3 6h12v12H3zm12 4 6-3v10l-6-3',
  phone:'M7 3H4c-1 0-2 1-2 2 0 8 8 16 16 16 1 0 2-1 2-2v-3l-5-2-2 2c-3-1-5-3-6-6l2-2z',
  clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 4v5l4 2',
  money:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 3v12m3-8c-2-2-6-2-6 0 0 3 6 1 6 4 0 2-4 2-6 0',
  shield:'M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6z',
  link:'m9 15 6-6m-8 4-2 2a3 3 0 0 0 4 4l3-3m0-8 3-3a3 3 0 0 1 4 4l-2 2',
  sparkle:'M12 2l2 7 8 3-8 2-2 8-3-8-7-2 7-3z',more:'M5 12h.1m7 0h.1m7 0h.1',menu:'M4 6h16M4 12h16M4 18h16',
  tick:'M4 17l6-6 3 3 7-8m-5 0h5v5',
};
export type GlyphName=keyof typeof paths;
export function Glyph({name}:{name:GlyphName}) {
  return <svg className="d-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>;
}
export function Btn({kind='light',icon,children,className='',...props}:ButtonHTMLAttributes<HTMLButtonElement>&{kind?:'light'|'dark'|'danger'|'outline-red'|'text';icon?:GlyphName}) {
  return <button type="button" className={'d-btn d-btn-'+kind+' '+className} {...props}>{icon&&<Glyph name={icon}/>} {children}</button>;
}
export function Check({checked,onChange,label,disabled=false}:{checked:boolean;onChange:()=>void;label:string;disabled?:boolean}) {
  return <label className="d-check"><input type="checkbox" checked={checked} onChange={onChange} disabled={disabled} aria-label={label}/><span aria-hidden="true"><Glyph name="check"/></span></label>;
}
export function Dialog({title,children,onClose,drawer=false,small=false,close=true}:{
  title:string;children:ReactNode;onClose:()=>void;drawer?:boolean;small?:boolean;close?:boolean;
}) {
  const ref=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const previous=document.activeElement as HTMLElement|null;
    ref.current?.focus();
    return ()=>{ if(previous?.isConnected)previous.focus(); };
  },[]);
  return <div className={'d-overlay '+(drawer?'drawer-bg':'')} onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}>
    <div ref={ref} className={drawer?'d-drawer':'d-dialog '+(small?'d-dialog-small':'')} role="dialog" aria-label={title} aria-modal="true" tabIndex={-1}
      onKeyDown={e=>{
        if(e.key==='Escape'){e.preventDefault();onClose();return;}
        if(e.key!=='Tab')return;
        const elements=Array.from(e.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href]'));
        if(!elements.length){e.preventDefault();return;}
        const first=elements[0],last=elements[elements.length-1];
        if(e.shiftKey&&(document.activeElement===first||document.activeElement===e.currentTarget)){e.preventDefault();last.focus();}
        else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
      }}>
      {close&&<button type="button" className="d-close" aria-label="Close dialog" onClick={onClose}><Glyph name="close"/></button>}
      {children}
    </div>
  </div>;
}
