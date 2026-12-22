import React,{memo,useEffect,useMemo,useRef,useState}from'react';
import{ArrowRight,Plus}from'lucide-react';
import{Bottle}from'./Bottle.jsx';
import{ProductCard}from'./ProductCard.jsx';
import{naira}from'./format.js';

const MIST='hair-mist';
// Printed on the back of the Hydrating Hair Mist bottle.
const ON_THE_BOTTLE=['Instantly moisturizes dry hair','Refreshes scalp and hair','Helps reduce breakage','Adds shine and softness'];
const clamp=value=>Math.min(1,Math.max(0,value));
const calm=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function Hero({content:c,mist,add,bottle,misted,flat}){
  const[back,setBack]=useState(false),[paused,setPaused]=useState(calm);
  return <section className="oj-hero">
    <div className="oj-say">
      <h1>{c.heading}</h1>
      <p>{c.description}</p>
      <div className="oj-acts">
        {mist?.stock?<button type="button" className="oj-btn" onClick={()=>add(mist)}>Add Hair Mist, {naira(mist.price)}</button>:<a className="oj-btn" href={c.buttonHref||'#shop'}>{c.button||'Shop'}</a>}
        {flat?mist?.stock&&<a className="oj-btn is-line" href="#shop">Shop all</a>:<button type="button" className="oj-btn is-line" onClick={()=>{bottle.current?.spray();setBack(false);}}>Spray the curls</button>}
      </div>
    </div>
    {!flat&&<div className="oj-side">
      {misted&&<button type="button" className="oj-text" onClick={()=>bottle.current?.dry()}>Dry the curls</button>}
      <button type="button" className="oj-text" onClick={()=>setBack(Boolean(bottle.current?.turn()))}>{back?'See the front':'Read the back'}</button>
      <button type="button" className="oj-text" onClick={()=>{const next=!paused;bottle.current?.pause(next);setPaused(next);}}>{paused?'Play motion':'Pause motion'}</button>
    </div>}
  </section>;
}

function OnTheBottle(){
  return <section className="oj-label" data-label><div className="oj-hold">
    <h2>What it says on the bottle</h2>
    <ul>{ON_THE_BOTTLE.map(line=><li key={line}>{line}</li>)}</ul>
    <p>Spray lightly on hair daily or as needed. Do not rinse out.</p>
  </div></section>;
}

const Shop=memo(function Shop({content:c,products,categories,add,demoMode}){
  const[category,setCategory]=useState('');
  const filled=useMemo(()=>categories.filter(cat=>products.some(p=>p.category_name===cat.name)),[categories,products]);
  const shown=category?products.filter(p=>p.category_name===category):products;
  return <section className="oj-wrap oj-shop" id="shop">
    <div className="oj-head"><h2>{c.heading}</h2><p>{c.description}</p></div>
    <div className="oj-tabs" role="group" aria-label="Filter products">
      <button type="button" aria-pressed={!category} onClick={()=>setCategory('')}>{c.allCategoriesLabel||'All'}</button>
      {filled.map(cat=><button type="button" key={cat.id} aria-pressed={category===cat.name} onClick={()=>setCategory(cat.name)}>{cat.name.replace(/,(?=\S)/g,', ')}</button>)}
    </div>
    <p className="oj-count" role="status">{shown.length} {shown.length===1?'product':'products'}</p>
    <div className="oj-grid">{shown.map((p,i)=><ProductCard key={p.id} product={p} add={add} copy={c} order={i} demoMode={demoMode}/>)}</div>
    {!shown.length&&<p>{c.emptyCatalogMessage||'New products are on the way.'}</p>}
  </section>;
});

function Story({content:c}){
  return <section className="oj-wrap oj-story" id={c.id}>
    <div className="oj-shot" data-open><img src={c.image||''} alt={c.imageAlt||''} loading="lazy"/></div>
    <div><h2>{c.heading}</h2><p>{c.description}</p>{c.button&&<a className="oj-link" href={c.buttonHref||'#shop'}>{c.button}</a>}</div>
  </section>;
}

function Benefits({content:c}){return <section className="oj-wrap oj-values"><ul>{(c.items||[]).map((item,i)=><li key={i}>{item.title||item}{item.description&&<span>{item.description}</span>}</li>)}</ul></section>;}

function Testimonials({content:c}){return <section className="oj-wrap oj-quotes">{(c.items||[]).map((item,i)=><figure key={i}><blockquote>{item.quote||item.description}</blockquote><figcaption>{item.author||item.title}</figcaption></figure>)}</section>;}

function Faq({content:c}){return <section className="oj-wrap oj-faq" id="faq"><h2>{c.heading}</h2><div>{(c.items||[]).map((item,i)=><details key={i}><summary>{item.question||item.title}<Plus size={20} strokeWidth={1.5} aria-hidden="true"/></summary><p>{item.answer||item.description}</p></details>)}</div></section>;}

function Newsletter({content:c,onNotice,api}){
  const submit=async event=>{event.preventDefault();const form=event.currentTarget;try{await api('/newsletter',{method:'POST',body:JSON.stringify({email:new FormData(form).get('email')})});onNotice(c.successMessage||'Thank you for joining us.');form.reset();}catch(error){onNotice(error.message);}setTimeout(()=>onNotice(''),3500);};
  return <section className="oj-wrap oj-news" id="journal"><div><h2>{c.heading}</h2><p>{c.description}</p></div>
    <form onSubmit={submit}><label htmlFor="newsletter-email">{c.emailLabel||'Email address'}</label><div><input id="newsletter-email" name="email" type="email" autoComplete="email" placeholder={c.placeholder} required/><button className="oj-btn" type="submit">{c.button||'Subscribe'}<ArrowRight size={16} aria-hidden="true"/></button></div></form></section>;
}

const sections={products:Shop,story:props=><Story {...props} content={{...props.content,id:'story'}}/>,imageText:Story,benefits:Benefits,testimonials:Testimonials,faq:Faq,newsletter:Newsletter};

export function Home({page,settings,products,categories,add,onNotice,api,demoMode}){
  const root=useRef(null),bottle=useRef(null),[misted,setMisted]=useState(false),[flat,setFlat]=useState(false);
  const visible=(page?.sections||[]).filter(section=>section.visible),hero=visible.find(section=>section.type==='hero');
  const mist=products.find(p=>p.slug===MIST),rest=visible.filter(section=>section!==hero&&sections[section.type]);

  // Everything that moves with the page is written once a frame from here.
  useEffect(()=>{
    const el=root.current;if(!el)return;let frame=0,arrived=false,top=-1;const still=calm(),was=new Map();
    const find=selector=>el.querySelector(selector),body=find('[data-body]'),label=find('[data-label]'),end=find('[data-end]'),stage=find('.oj-stage');
    const shots=[...el.querySelectorAll('[data-open]')],lines=[...el.querySelectorAll('.oj-label li')],fades=[...el.querySelectorAll('.oj-hero .oj-say,.oj-hero .oj-side')],hold=find('.oj-hold'),sand=find('.oj-sand');
    // Write a style only when it has changed, straight onto the element that needs it.
    const put=(node,name,value)=>{if(!node)return;const key=`${name}:${value}`,seen=was.get(node)||{};if(seen[name]===key)return;seen[name]=key;was.set(node,seen);node.style.setProperty(name,value);};
    const update=()=>{frame=0;
      // read everything first, then write, so the browser lays the page out once
      const height=window.innerHeight,head=el.offsetTop,bodyBox=body.getBoundingClientRect(),labelBox=label?.getBoundingClientRect(),endBox=end?.getBoundingClientRect(),boxes=still?[]:shots.map(shot=>shot.getBoundingClientRect());
      if(head!==top){top=head;el.style.setProperty('--head',`${head}px`);}
      shots.forEach((shot,i)=>{const box=boxes[i];if(still)put(shot,'--in',1);else if(box.top<height*1.2&&box.bottom>-height)put(shot,'--in',clamp((height-box.top)/(height*.8)).toFixed(3));});
      if(!labelBox)return;
      const into=clamp(1-labelBox.top/height),past=bodyBox.top<=0,run=clamp(-labelBox.top/(labelBox.height-height)),sandy=past?0:clamp(into*1.5-.15);
      for(const node of fades)put(node,'opacity',clamp(1-into*2.4).toFixed(3));
      put(hold,'opacity',Math.min(clamp((into-.45)/.5),clamp((bodyBox.top/height-.72)/.26)).toFixed(3));put(sand,'opacity',sandy.toFixed(3));if(stage.querySelector('img'))put(stage,'--sandy',sandy.toFixed(3));
      const now=Math.min(3,Math.floor(run*4.6));lines.forEach((line,i)=>{line.classList.toggle('is-on',run>0&&i<=now);line.classList.toggle('is-now',i===now&&run>0&&run<.87);});
      put(stage,'transform',endBox&&endBox.bottom<height?`translate3d(0,${(endBox.bottom-height).toFixed(1)}px,0)`:'none');
      const api3d=bottle.current;if(!api3d)return;
      api3d.pose(past?2:into,past);api3d.show(!(bodyBox.top<=0&&bodyBox.bottom>=height));
      if(endBox&&endBox.top<height*.35){if(!arrived){arrived=true;api3d.spray(false);}}else if(endBox&&endBox.top>height)arrived=false;
    };
    const ask=()=>{if(!frame)frame=requestAnimationFrame(update);};el.ask=ask;
    window.addEventListener('scroll',ask,{passive:true});window.addEventListener('resize',ask);
    const grown=new ResizeObserver(ask);grown.observe(el);ask();
    return()=>{window.removeEventListener('scroll',ask);window.removeEventListener('resize',ask);grown.disconnect();cancelAnimationFrame(frame);};
  },[Boolean(hero)]);
  // The sections arrive after the page loads, so a link such as /#shop has to be followed here.
  useEffect(()=>{const id=decodeURIComponent(window.location.hash.slice(1));if(id&&id!=='top')document.getElementById(id)?.scrollIntoView({behavior:'instant'});},[]);

  if(!page)return <main id="top" ref={root} className="oj-wrap oj-lost"><h1>We could not load the store</h1><p>Please check your connection and try again.</p><button type="button" className="oj-btn" onClick={()=>window.location.reload()}>Try again</button></main>;
  return <main id="top" ref={root} className={`oj-home${hero?' has-stage':''}`}>
    {hero&&<><div className="oj-back" aria-hidden="true"/><div className="oj-sand" aria-hidden="true"/>
      <Bottle className="is-fixed" label="3D model of the OJ Naturals Hydrating Hair Mist bottle beside hanging curls. Drag to turn it, click it to spray." onReady={(api3d,failed)=>{bottle.current=api3d;if(failed)setFlat(true);root.current?.ask?.();}} onChange={amount=>setMisted(amount>.15)}/>
      <Hero content={hero.content||{}} mist={mist} add={add} bottle={bottle} misted={misted} flat={flat}/><OnTheBottle/></>}
    <div className="oj-body" data-body>{rest.map((section,i)=>{const Section=sections[section.type],{background,padding,align}=section.styles||{};return <div key={`${section.type}-${i}`} className={`oj-sec bg-${background||'default'} pad-${padding||'normal'}`} style={align?{textAlign:align}:undefined}><Section content={section.content||{}} products={products} categories={categories} add={add} onNotice={onNotice} api={api} demoMode={demoMode}/></div>;})}</div>
    {hero&&<section className="oj-end" data-end><div className="oj-say"><h2>{(settings.footerTagline||'Let your hair do the talking').trim().replace(/\.$/,'')}</h2>
      {mist&&<p>{mist.name}, {naira(mist.price)}</p>}
      <div className="oj-acts">{mist?.stock?<button type="button" className="oj-btn" onClick={()=>add(mist)}>Add to bag</button>:<a className="oj-btn" href="#shop">Shop</a>}{!flat&&<button type="button" className="oj-btn is-line" onClick={()=>bottle.current?.spray()}>Spray again</button>}</div></div></section>}
  </main>;
}
