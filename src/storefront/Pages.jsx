import React,{useEffect,useRef,useState}from'react';
import{contentPages,withDemoPreview}from'../contentPages.jsx';
import{ProductCard,reveal}from'./ProductCard.jsx';
import{naira}from'./format.js';

const clamp=value=>Math.min(1,Math.max(0,value));
const calm=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Runs once a frame while the page scrolls.
function useScroll(update){
  const latest=useRef(update);latest.current=update;
  useEffect(()=>{let frame=0;const run=()=>{frame=0;latest.current();},ask=()=>{frame||=requestAnimationFrame(run);};
    window.addEventListener('scroll',ask,{passive:true});window.addEventListener('resize',ask);ask();
    return()=>{window.removeEventListener('scroll',ask);window.removeEventListener('resize',ask);cancelAnimationFrame(frame);};},[]);
}

function Rise({as:Tag='div',className='',...props}){
  const ref=useRef(null);useEffect(()=>reveal(ref.current),[]);
  return <Tag ref={ref} className={`oj-rise ${className}`} {...props}/>;
}

const find=(products,slugs=[])=>slugs.map(slug=>products.find(p=>p.slug===slug)).filter(Boolean);

// A product on one line, for use inside reading text.
function Pick({product:p,label,add,demoMode}){
  const href=withDemoPreview(`/products/${p.slug}`,demoMode);
  return <li className="oj-pick"><a href={href} tabIndex={-1} aria-hidden="true"><img src={p.images?.[0]||''} alt="" loading="lazy" decoding="async"/></a>
    <div><a href={href}>{p.name}</a><span>{naira(p.price)}</span>{label&&<span>On the label: {label}</span>}</div>
    <button type="button" className="oj-btn is-line" disabled={!p.stock} onClick={()=>add(p)} aria-label={p.stock?`Add to bag: ${p.name}`:`${p.name} is sold out`}>{p.stock?'Add to bag':'Sold out'}</button></li>;
}

function Picks({products,slugs,labels={},...props}){
  const items=find(products,slugs);
  return items.length?<ul className="oj-picks">{items.map(p=><Pick key={p.id} product={p} label={labels[p.slug]} {...props}/>)}</ul>:null;
}

// A photograph that opens as it comes up the page.
function OpeningShot({src,alt=''}){
  const ref=useRef(null);
  useScroll(()=>{const shot=ref.current;if(!shot)return;const box=shot.getBoundingClientRect(),height=window.innerHeight;shot.style.setProperty('--in',calm()?1:clamp((height-box.top)/(height*.7)).toFixed(3));});
  return <div className="oj-shot oj-wide" ref={ref}><img src={src} alt={alt}/></div>;
}

// A statement whose words darken as it is scrolled through.
function Statement({text}){
  const ref=useRef(null),words=text.split(' ');
  useScroll(()=>{const el=ref.current;if(!el)return;const box=el.getBoundingClientRect(),height=window.innerHeight,read=calm()?1:clamp((height*.86-box.top)/(box.height+height*.32));
    [...el.children].forEach((word,i)=>word.classList.toggle('is-on',i<=read*words.length));});
  return <p className="oj-words" ref={ref}>{words.map((word,i)=><React.Fragment key={i}><span>{word}</span>{' '}</React.Fragment>)}</p>;
}

function Story({page,products,add,settings,photo,demoMode}){
  const[belief,routine,promise]=page.sections,starters=find(products,routine.products);
  return <>
    <header className="oj-wrap oj-intro"><h1>{page.heading}</h1><p>{page.lead}</p></header>
    {photo&&<div className="oj-wrap"><OpeningShot src={photo} alt="The OJ Naturals range"/></div>}
    <section className="oj-wrap oj-belief"><h2 className="oj-small">{belief.heading}</h2><Statement text={belief.paragraphs[0]}/><Rise as="p">{belief.paragraphs[1]}</Rise></section>
    <section className="oj-band is-mist"><div className="oj-wrap">
      <div className="oj-pair"><h2>{routine.heading}</h2><div>{routine.paragraphs.map(text=><p key={text}>{text}</p>)}</div></div>
      {starters.length>0&&<div className="oj-grid is-three">{starters.map((p,i)=><ProductCard key={p.id} product={p} add={add} order={i} demoMode={demoMode}/>)}</div>}
    </div></section>
    <section className="oj-band is-sand"><div className="oj-wrap oj-pair"><h2>{promise.heading}</h2><div>{promise.paragraphs.map(text=><p key={text}>{text}</p>)}
      <div className="oj-acts"><a className="oj-btn" href={withDemoPreview(page.link.href,demoMode)}>{page.link.label}</a>{settings.whatsappUrl&&<a className="oj-btn is-line" href={settings.whatsappUrl} target="_blank" rel="noreferrer">Ask us on WhatsApp</a>}</div></div></div></section>
  </>;
}

const STEP_NAMES=['Cleanse','Condition','Style','Refresh'];

function Guide({page,products,add,demoMode}){
  const stage=useRef(null),curl=useRef(null),steps=useRef([]),[now,setNow]=useState(0),[flat,setFlat]=useState(false);
  const place=()=>{const line=window.innerHeight*(window.matchMedia('(max-width:760px),(max-width:1100px) and (orientation:portrait)').matches?.62:.5);let value=0;
    steps.current.forEach((step,i)=>{if(!step||!i)return;const turn=clamp((line+window.innerHeight*.3-step.getBoundingClientRect().top)/(window.innerHeight*.3));if(turn)value=i-1+turn;});
    curl.current?.set(value);setNow(Math.round(value));};
  useScroll(place);
  useEffect(()=>{let gone=false;
    import('./curl3d.js').then(({mountCurl})=>{if(gone)return;curl.current=mountCurl(stage.current,{label:'3D lock of curly hair that changes with each step: dry, washed, defined, then soft and finished.'});place();}).catch(error=>{console.error('3D curl unavailable',error);if(!gone)setFlat(true);});
    return()=>{gone=true;curl.current?.destroy();curl.current=null;};},[]);
  const photo=find(products,page.sections[now]?.products)[0]?.images?.[0];
  return <>
    <header className="oj-wrap oj-intro"><h1>{page.heading}</h1><p>{page.lead}</p></header>
    <div className="oj-wrap oj-guide">
      <div className="oj-curl" ref={stage}>{flat&&photo&&<img src={photo} alt=""/>}
        <nav aria-label="Steps">{page.sections.map((step,i)=><a key={step.heading} href={`#step-${i+1}`} aria-current={now===i?'step':undefined}>{STEP_NAMES[i]}</a>)}</nav></div>
      <ol className="oj-steps">{page.sections.map((step,i)=><li key={step.heading} id={`step-${i+1}`} ref={node=>{steps.current[i]=node;}}>
        <h2>{step.heading}</h2>{step.paragraphs.map(text=><p key={text}>{text}</p>)}
        <Picks products={products} slugs={step.products} add={add} demoMode={demoMode}/></li>)}</ol>
    </div>
    <section className="oj-band is-sand"><div className="oj-wrap oj-pair"><h2>When to ask a professional</h2><div><p>{page.note}</p><div className="oj-acts"><a className="oj-btn" href={withDemoPreview(page.link.href,demoMode)}>{page.link.label}</a></div></div></div></section>
  </>;
}

function Ingredients({page,products,add,demoMode}){
  const groups=page.sections.slice(0,-1),label=page.sections.at(-1);
  return <>
    <header className="oj-wrap oj-intro"><h1>{page.heading}</h1><p>{page.lead}</p></header>
    <div className="oj-layers">{groups.map((group,i)=><section key={group.heading} style={{'--i':i}}><div className="oj-wrap oj-pair"><h2>{group.heading}</h2><div>{group.paragraphs.map(text=><p key={text}>{text}</p>)}
      <Picks products={products} slugs={group.products} labels={page.onLabel} add={add} demoMode={demoMode}/></div></div></section>)}</div>
    <section className="oj-band oj-after"><div className="oj-wrap oj-pair"><h2>{label.heading}</h2><div>{label.paragraphs.map(text=><p key={text}>{text}</p>)}<p className="oj-note">{page.note}</p>
      <div className="oj-acts"><a className="oj-btn" href={withDemoPreview(page.link.href,demoMode)}>{page.link.label}</a></div></div></div></section>
  </>;
}

const articlePhoto=(article,products)=>find(products,article.products)[0]?.images?.[0];

function Journal({page,products,demoMode}){
  return <>
    <header className="oj-wrap oj-intro"><h1>{page.heading}</h1><p>{page.lead}</p></header>
    <div className="oj-wrap oj-reads">{page.articles.map(article=>{const photo=articlePhoto(article,products);
      return <Rise as="article" key={article.slug}><a href={withDemoPreview(`/journal/${article.slug}`,demoMode)}>
        <div className="oj-pic">{photo&&<img src={photo} alt="" loading="lazy" decoding="async"/>}</div>
        <div><h2>{article.heading}</h2><p>{article.paragraphs[0]}</p><span className="oj-link">Read the article</span></div></a></Rise>;})}</div>
  </>;
}

function Article({article,products,add,demoMode}){
  const bar=useRef(null),body=useRef(null),all=contentPages['/journal'].articles,next=all[(all.indexOf(article)+1)%all.length],photo=articlePhoto(article,products);
  useScroll(()=>{const box=body.current?.getBoundingClientRect();if(box)bar.current.style.transform=`scaleX(${clamp((window.innerHeight*.7-box.top)/box.height).toFixed(3)})`;});
  return <>
    <div className="oj-progress" aria-hidden="true"><i ref={bar}/></div>
    <header className="oj-wrap oj-intro is-article"><a className="oj-link" href={withDemoPreview('/journal',demoMode)}>All articles</a><h1>{article.heading}</h1></header>
    <div className="oj-wrap oj-article">
      {photo&&<div className="oj-pic"><img src={photo} alt=""/></div>}
      <div><div ref={body}>{article.paragraphs.map(text=><p key={text}>{text}</p>)}</div>
        {find(products,article.products).length>0&&<><h2>Products for this</h2><Picks products={products} slugs={article.products} add={add} demoMode={demoMode}/></>}</div>
    </div>
    <section className="oj-band is-mist"><div className="oj-wrap"><p>Read next</p><a className="oj-next" href={withDemoPreview(`/journal/${next.slug}`,demoMode)}>{next.heading}</a></div></section>
  </>;
}

const VIEWS={'/about':Story,'/hair-care-guide':Guide,'/ingredients':Ingredients,'/journal':Journal};

export function ContentPage({page,path,...props}){
  const View=page.article?Article:VIEWS[path]||Journal;
  useEffect(()=>{const id=window.location.hash.slice(1);if(id)document.getElementById(id)?.scrollIntoView({behavior:'instant'});},[]);
  return <main className="oj-page" id="top"><View page={page} article={page.article} {...props}/></main>;
}
