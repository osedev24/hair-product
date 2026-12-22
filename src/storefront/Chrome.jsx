import React,{useEffect,useState}from'react';
import{Menu,X}from'lucide-react';
import{Logo}from'./Logo.jsx';
import{withDemoPreview}from'../contentPages.jsx';

export function Header({settings,links,quantity,onBag,overlay,path,demoMode}){
  const[open,setOpen]=useState(false),[scrolled,setScrolled]=useState(false);
  useEffect(()=>{const check=()=>setScrolled(window.scrollY>24);check();window.addEventListener('scroll',check,{passive:true});return()=>window.removeEventListener('scroll',check);},[]);
  useEffect(()=>{if(!open)return;const close=event=>{if(event.key==='Escape')setOpen(false);};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close);},[open]);
  return <>{settings.announcement&&<div className="oj-announce">{settings.announcement}</div>}
    <header className={`oj-top${overlay&&!scrolled&&!open?' is-clear':''}`}>
      <a className="oj-name" href={withDemoPreview('/',demoMode)}><Logo settings={settings}/></a>
      <nav className={open?'is-open':''} aria-label="Main" id="oj-menu">{links.map((link,i)=><a key={i} href={withDemoPreview(link.href||'/',demoMode)} aria-current={link.href===path?'page':link.href!=='/'&&path?.startsWith(`${link.href}/`)?'true':undefined} onClick={()=>setOpen(false)}>{link.label}</a>)}</nav>
      <button type="button" className="oj-bag" aria-label={`Open bag, ${quantity} ${quantity===1?'item':'items'}`} onClick={onBag}>Bag ({quantity})</button>
      <button type="button" className="oj-menu" aria-label="Menu" aria-expanded={open} aria-controls="oj-menu" onClick={()=>setOpen(!open)}>{open?<X size={20}/>:<Menu size={20}/>}</button>
    </header></>;
}

export function Footer({settings,groups,socials,demoMode,onAdmin}){
  const linked=socials.filter(social=>social.url);
  return <footer className="oj-foot"><div className="oj-wrap">
    <div><p className="oj-foot-line"><Logo settings={settings}/></p><p>{settings.footerNote}</p></div>
    {groups.map((group,i)=><div key={i}><h2>{group.title}</h2>{(group.links||[]).map((link,j)=><a key={j} href={withDemoPreview(link.href||'#',demoMode)}>{link.label}</a>)}</div>)}
    <div><h2>Contact</h2>{settings.contactEmail&&<a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>}{settings.contactPhone&&<a href={`tel:${settings.contactPhone}`}>{settings.contactPhone}</a>}{linked.map((social,i)=><a key={i} href={social.url} target="_blank" rel="noreferrer">{social.label}</a>)}</div>
    <div className="oj-foot-end"><span>{settings.copyright}</span><a href="/admin" onClick={onAdmin}>Admin</a></div>
  </div></footer>;
}
