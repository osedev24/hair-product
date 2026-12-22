import React,{useEffect,useRef,useState}from'react';

// Loads the 3D bottle only when it is needed, and falls back to a still picture without WebGL or on a very slow device.
export function Bottle({solo=false,label,onReady,onChange,className='',stageRef}){
  const own=useRef(null),host=stageRef||own,[state,setState]=useState('loading');
  const handlers=useRef({});handlers.current={onReady,onChange};
  useEffect(()=>{
    let api=null,gone=false;
    import('./bottle3d.js').then(({mountBottle})=>{
      if(gone)return;
      api=mountBottle(host.current,{solo,label,onChange:value=>handlers.current.onChange?.(value),onSlow:()=>{if(gone||!api)return;api.destroy();api=null;setState('failed');handlers.current.onReady?.(null,true);}});
      setState('ready');handlers.current.onReady?.(api);
    }).catch(error=>{console.error('3D bottle unavailable',error);if(!gone){setState('failed');handlers.current.onReady?.(null,true);}});
    return()=>{gone=true;handlers.current.onReady?.(null);api?.destroy();};
  },[solo,label]);
  return <div ref={host} className={`oj-stage ${className}`}>
    {state==='loading'&&<p className="oj-stage-wait">Loading the bottle</p>}
    {state==='failed'&&<img className="oj-stage-photo" src="/brand/hair-mist.webp" alt="OJ Naturals Hydrating Hair Mist bottle"/>}
  </div>;
}
