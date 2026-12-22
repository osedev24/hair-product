import React,{useEffect,useRef}from'react';
import{withDemoPreview}from'../contentPages.jsx';
import{naira,readDescription}from'./format.js';

// Cards rise into place the first time they come into view.
let watcher;
export function reveal(card){
  watcher??=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('is-in');watcher.unobserve(entry.target);}},{rootMargin:'100000px 0px -5% 0px'});
  watcher.observe(card);return()=>watcher.unobserve(card);
}

export function ProductCard({product:p,add,copy={},demoMode,order=0}){
  const card=useRef(null);useEffect(()=>reveal(card.current),[]);
  const about=readDescription(p.description).lead.split('\n')[0],href=withDemoPreview(`/products/${p.slug}`,demoMode);
  return <article ref={card} className={`oj-card${p.stock?'':' is-out'}`} style={{'--c':order%4}}>
    <a className="oj-pic" href={href} tabIndex={-1} aria-hidden="true"><img src={p.images?.[0]||''} alt="" loading="lazy" decoding="async"/></a>
    <h3><a href={href}>{p.name}</a></h3>
    <strong>{naira(p.price)}</strong>
    <p>{p.stock?about:(copy.restockLabel||'Restocking soon')}</p>
    <button type="button" className="oj-btn is-line" disabled={!p.stock} onClick={()=>add(p)} aria-label={p.stock?`${copy.addLabel||'Add to bag'}: ${p.name}`:`${p.name} is sold out`}>{p.stock?(copy.addLabel||'Add to bag'):'Sold out'}</button>
  </article>;
}
