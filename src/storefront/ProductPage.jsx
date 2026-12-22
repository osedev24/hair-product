import React,{useEffect,useMemo,useRef,useState}from'react';
import{Minus,Plus}from'lucide-react';
import{withDemoPreview}from'../contentPages.jsx';
import{Bottle}from'./Bottle.jsx';
import{ProductCard}from'./ProductCard.jsx';
import{goesWellWith,naira,readDescription}from'./format.js';

const IN_3D=new Set(['hair-mist']);

export function ProductPage({slug,products,settings,add,api,demoMode}){
  const known=products.find(p=>p.slug===slug),[product,setProduct]=useState(known||null),[error,setError]=useState('');
  const[view,setView]=useState(IN_3D.has(slug)?'3d':0),[quantity,setQuantity]=useState(1),[flat,setFlat]=useState(false),bottle=useRef(null);
  useEffect(()=>{if(known||demoMode){if(!known)setError('Product not found');return;}api(`/products/${encodeURIComponent(slug)}`).then(setProduct).catch(e=>setError(e.message));},[slug]);
  const brand=(settings.brandName||'OJ Naturals').trim(),about=useMemo(()=>readDescription(product?.description),[product]);
  useEffect(()=>{if(!product)return;document.title=`${product.name} | ${brand}`;const meta=document.querySelector('meta[name="description"]');if(meta)meta.content=about.lead.slice(0,160);},[product,brand]);
  const shop=withDemoPreview('/#shop',demoMode);
  if(error)return <main className="oj-product oj-wrap"><h1>{error}</h1><a className="oj-btn" href={shop}>Back to the shop</a></main>;
  if(!product)return <main className="oj-product oj-wrap" role="status">Loading product</main>;
  const images=product.images||[],has3d=IN_3D.has(slug),low=product.stock>0&&product.stock<=Number(product.low_stock_threshold||0),related=goesWellWith(product,products);
  return <main className="oj-product">
    <div className="oj-wrap oj-buy">
      <div className="oj-gallery">
        <div className="oj-main">{view==='3d'?<><Bottle solo label={`3D model of ${product.name}. Drag to turn it, click it to spray.`} onReady={(value,failed)=>{bottle.current=value;if(failed)setFlat(true);}}/>{!flat&&<div className="oj-side"><button type="button" className="oj-text" onClick={()=>bottle.current?.turn()}>Turn it round</button><button type="button" className="oj-text" onClick={()=>bottle.current?.spray()}>Spray</button></div>}</>:<img src={images[view]||''} alt={product.name}/>}</div>
        {(has3d||images.length>1)&&<div className="oj-thumbs" role="group" aria-label="Product views">
          {has3d&&<button type="button" aria-pressed={view==='3d'} onClick={()=>setView('3d')}>{flat?'Bottle':'View in 3D'}</button>}
          {images.map((src,i)=><button type="button" key={src} aria-pressed={view===i} aria-label={`Photo ${i+1}`} onClick={()=>setView(i)}><img src={src} alt=""/></button>)}
        </div>}
      </div>
      <div className="oj-info">
        <a className="oj-link" href={shop}>All products</a>
        <h1>{product.name}</h1>
        <strong className="oj-price">{naira(product.price)}</strong>
        {about.lead.split('\n').map(line=><p key={line}>{line}</p>)}
        {product.stock?<div className="oj-order"><div className="oj-qty" role="group" aria-label="Quantity"><button type="button" aria-label="One fewer" disabled={quantity<2} onClick={()=>setQuantity(q=>q-1)}><Minus size={16}/></button><span aria-live="polite">{quantity}</span><button type="button" aria-label="One more" disabled={quantity>=product.stock} onClick={()=>setQuantity(q=>q+1)}><Plus size={16}/></button></div><button type="button" className="oj-btn" onClick={()=>{add(product,quantity);setQuantity(1);}}>Add to bag, {naira(product.price*quantity)}</button></div>:<div className="oj-order"><button type="button" className="oj-btn" disabled>Sold out</button><p>Restocking soon.</p></div>}
        {low&&<p className="oj-low">Only {product.stock} left</p>}
        {settings.whatsappUrl&&<a className="oj-link" href={settings.whatsappUrl} target="_blank" rel="noreferrer">Ask us on WhatsApp</a>}
        <dl className="oj-facts">
          {about.does.length>0&&<div><dt>What it does</dt><dd><ul>{about.does.map(line=><li key={line}>{line}</li>)}</ul></dd></div>}
          {about.use&&<div><dt>How to use</dt><dd>{about.use}</dd></div>}
          {about.best&&<div><dt>Best for</dt><dd>{about.best}</dd></div>}
          {about.size&&<div><dt>Size</dt><dd>{about.size}</dd></div>}
        </dl>
      </div>
    </div>
    {related.length>0&&<section className="oj-wrap oj-related"><h2>Goes well with</h2><div className="oj-grid is-still">{related.map((p,i)=><ProductCard key={p.id} product={p} add={add} order={i} demoMode={demoMode}/>)}</div></section>}
  </main>;
}
