import React from'react';
import{withDemoPreview}from'../contentPages.jsx';
import{naira,readDescription}from'./format.js';

export function ProductCard({product:p,add,copy={},demoMode,order=0}){
  const about=readDescription(p.description).lead.split('\n')[0],href=withDemoPreview(`/products/${p.slug}`,demoMode);
  return <article className={`oj-card${p.stock?'':' is-out'}`} style={{'--c':order%4}}>
    <a className="oj-pic" href={href} tabIndex={-1} aria-hidden="true"><img src={p.images?.[0]||''} alt="" loading="lazy"/></a>
    <h3><a href={href}>{p.name}</a></h3>
    <strong>{naira(p.price)}</strong>
    <p>{p.stock?about:(copy.restockLabel||'Restocking soon')}</p>
    <button type="button" className="oj-btn is-line" disabled={!p.stock} onClick={()=>add(p)} aria-label={p.stock?`${copy.addLabel||'Add to bag'}: ${p.name}`:`${p.name} is sold out`}>{p.stock?(copy.addLabel||'Add to bag'):'Sold out'}</button>
  </article>;
}
