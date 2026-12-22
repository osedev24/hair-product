import React,{useEffect,useState}from'react';

// Shows the logo uploaded in the admin. A logo saved on a plain background (a JPEG, say) has
// that background removed and its empty edges trimmed; any other picture is shown as it is.
const done=new Map();
function tidy(url){
  if(!done.has(url))done.set(url,new Promise(resolve=>{
    const img=new Image();img.crossOrigin='anonymous';
    img.onerror=()=>resolve(url);
    img.onload=()=>{try{
      const k=Math.min(1,700/Math.max(img.width,img.height)),w=Math.round(img.width*k),h=Math.round(img.height*k);
      const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
      const pen=canvas.getContext('2d',{willReadFrequently:true});pen.drawImage(img,0,0,w,h);
      const image=pen.getImageData(0,0,w,h),d=image.data,at=(x,y)=>(y*w+x)*4;
      const corners=[at(3,3),at(w-4,3),at(3,h-4),at(w-4,h-4)],paper=[0,1,2].map(c=>corners.reduce((sum,i)=>sum+d[i+c],0)/4);
      const plain=corners.every(i=>d[i+3]===255&&[0,1,2].every(c=>Math.abs(d[i+c]-paper[c])<14));
      let left=w,top=h,right=0,bottom=0;
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const i=at(x,y);
        if(plain){
          let cover=0;for(let c=0;c<3;c++){const gap=d[i+c]-paper[c];cover=Math.max(cover,gap<0?-gap/(paper[c]||1):gap/(255-paper[c]||1)*(255-paper[c]>40?1:0));}
          cover=Math.min(1,Math.max(0,(cover-.16)/.7));
          if(cover>0)for(let c=0;c<3;c++)d[i+c]=(d[i+c]-(1-cover)*paper[c])/cover;
          d[i+3]=cover*255;
        }
        if(d[i+3]>40){if(x<left)left=x;if(x>right)right=x;if(y<top)top=y;if(y>bottom)bottom=y;}
      }
      if(right<=left||bottom<=top)return resolve(url);
      const out=document.createElement('canvas');out.width=right-left+1;out.height=bottom-top+1;
      pen.putImageData(image,0,0);out.getContext('2d').drawImage(canvas,-left,-top);resolve(out.toDataURL('image/png'));
    }catch{resolve(url);}};
    img.src=url;
  }));
  return done.get(url);
}

export function Logo({settings}){
  const url=settings.logoUrl,name=(settings.brandName||'').trim(),[src,setSrc]=useState('');
  useEffect(()=>{let gone=false;setSrc('');if(url)tidy(url).then(value=>{if(!gone)setSrc(value);});return()=>{gone=true;};},[url]);
  if(!url)return <>{name}</>;
  return <img className="oj-logo" src={src||undefined} alt={name}/>;
}
