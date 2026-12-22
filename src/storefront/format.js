export const naira=value=>`₦${Number(value||0).toLocaleString('en-NG')}`;

const LABELS=['Description','What It Does','How to Use','Size','Best For'];

// Product descriptions are typed in the admin as "How to Use: ..." blocks. Split them so the
// product page can lay each part out; anything that does not follow the pattern stays as plain text.
export function readDescription(text=''){
  const parts={lead:'',does:[],use:'',size:'',best:''};
  const marker=new RegExp(`^\\s*(${LABELS.join('|')})\\s*:`,'im');
  const chunks=String(text).replace(/\r/g,'').split(new RegExp(`^\\s*(${LABELS.join('|')})\\s*:`,'gim'));
  let intro=chunks[0].trim();
  // The first line often repeats the product name.
  const lines=intro.split('\n').map(line=>line.trim()).filter(Boolean);
  if(lines.length>1&&lines[0].length<48&&!/[.!]$/.test(lines[0]))lines.shift();
  else if(lines.length===1&&marker.test(text)&&lines[0].length<48)lines.shift();
  intro=lines.join('\n');
  for(let i=1;i<chunks.length;i+=2){
    const key=chunks[i].toLowerCase(),value=(chunks[i+1]||'').trim();
    if(key==='description')parts.lead=value;
    else if(key==='what it does')parts.does=value.split('\n').map(line=>line.replace(/^\s*[*•-]\s*/,'').trim()).filter(Boolean);
    else if(key==='how to use')parts.use=value;
    else if(key==='size')parts.size=value.replace(/\.$/,'');
    else parts.best=value;
  }
  parts.lead=[intro,parts.lead].filter(Boolean).join('\n');
  return parts;
}

const base=name=>String(name||'').toLowerCase().replace(/\(.*?\)/g,'').trim();

// Sets that contain this product (or the contents of this set) first, then the same category.
export function goesWellWith(product,products,limit=4){
  const text=String(product.description||'').toLowerCase(),name=base(product.name);
  const score=other=>{
    let points=other.stock?1:0;
    if(String(other.description||'').toLowerCase().includes(name)&&base(other.name)!==name)points+=4;
    if(text.includes(base(other.name))&&base(other.name)!==name)points+=4;
    if(other.category_name&&other.category_name===product.category_name)points+=2;
    if(base(other.name)===name)points-=3;
    return points;
  };
  return products.filter(other=>other.id!==product.id).map(other=>[score(other),other]).sort((a,b)=>b[0]-a[0]).slice(0,limit).map(([,other])=>other);
}
