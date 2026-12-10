const clamp=(n:number)=>Math.max(0,Math.min(1,n));
function visualCopy(source:HTMLElement){
 const clone=source.cloneNode(true) as HTMLElement;
 clone.setAttribute('aria-hidden','true');clone.setAttribute('inert','');clone.removeAttribute('id');
 clone.querySelectorAll('[id]').forEach(node=>node.removeAttribute('id'));
 // A tile should contain the actual video frame at the split, not a second
 // playing decoder. Capture once, then share that still across all the tiles.
 const originals=source.querySelectorAll('video');
 clone.querySelectorAll('video').forEach((video,index)=>{
  const original=originals[index],img=document.createElement('img');
  img.alt='';img.className=video.className;img.style.cssText=video.style.cssText;
  let frame=original?.poster||'';
  if(original?.readyState>=2){try{
   const canvas=document.createElement('canvas');canvas.width=Math.min(960,original.videoWidth);canvas.height=Math.round(canvas.width*original.videoHeight/original.videoWidth);
   canvas.getContext('2d')?.drawImage(original,0,0,canvas.width,canvas.height);frame=canvas.toDataURL('image/webp',.75);
  }catch{/* The poster remains available if a future cross-origin film cannot be sampled. */}}
  img.src=frame;video.replaceWith(img);
 });
 return clone;
}
function freeze(source:HTMLElement,value:boolean){source.dispatchEvent(new CustomEvent('iobs:scene-freeze',{detail:value}));}

/** Two inert visual halves. The accessible source remains the only live copy. */
export function curtainTransition(source:HTMLElement,layer:HTMLElement){
 let panels:HTMLElement[]=[];let size='';
 const clear=()=>{panels.forEach(p=>p.remove());panels=[];source.style.visibility='';freeze(source,false);};
 return{
  update(progress:number){
   const p=clamp((progress-.42)/.58),rect=source.getBoundingClientRect(),key=`${rect.width}:${rect.height}`;
   if(p<=0){if(panels.length)clear();return;}
   if(key!==size){clear();size=key;}
   if(!panels.length){const base=visualCopy(source);for(let i=0;i<2;i++){
    const panel=document.createElement('div');panel.className=`b-curtain-panel b-curtain-${i===0?'left':'right'}`;panel.setAttribute('aria-hidden','true');panel.setAttribute('inert','');
    const copy=base.cloneNode(true) as HTMLElement;copy.style.width=`${rect.width}px`;copy.style.minHeight=`${rect.height}px`;panel.append(copy);layer.append(panel);panels.push(panel);
   }freeze(source,true);}
   source.style.visibility='hidden';
   panels.forEach((panel,i)=>{panel.style.transform=`translate3d(${(i===0?-1:1)*p*56}%,0,0)`;});
  },destroy:clear,
 };
}

/** Reversible, deterministic facet motion; no independent timers or playback. */
export function mosaicTransition(source:HTMLElement,layer:HTMLElement){
 const cols=8,rows=5;let tiles:HTMLElement[]=[];let width=0,height=0;
 const clear=()=>{tiles.forEach(t=>t.remove());tiles=[];source.style.visibility='';freeze(source,false);};
 return{
  update(progress:number){
   const p=clamp((progress-.4)/.6),rect=source.getBoundingClientRect();
   if(p<=0){if(tiles.length)clear();return;}
   if(width!==rect.width||height!==rect.height){clear();width=rect.width;height=rect.height;}
   if(!tiles.length){const base=visualCopy(source);freeze(source,true);
    for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
     const tile=document.createElement('div');tile.className='b-mosaic-tile';tile.setAttribute('aria-hidden','true');tile.setAttribute('inert','');
     Object.assign(tile.style,{left:`${col*100/cols}%`,top:`${row*100/rows}%`,width:`${100/cols+.05}%`,height:`${100/rows+.05}%`});
     const copy=base.cloneNode(true) as HTMLElement;Object.assign(copy.style,{position:'absolute',margin:'0',left:`${-col*width/cols}px`,top:`${-row*height/rows}px`,width:`${width}px`,height:`${height}px`,minHeight:'0'});
     tile.append(copy);layer.append(tile);tiles.push(tile);
    }
   }
   source.style.visibility='hidden';
   tiles.forEach((tile,index)=>{
    const col=index%cols,row=Math.floor(index/cols),dx=(col+.5-cols/2)/(cols/2),dy=(row+.5-rows/2)/(rows/2);
    const delay=Math.hypot(dx,dy)*.12,u=clamp((p-delay)/(1-delay)),e=u*u,seed=Math.sin(index*12.7);
    tile.style.transform=`translate3d(${dx*width*.8*e}px,${(dy-.35)*height*e}px,${seed*420*e}px) rotateX(${(dy*85+seed*20)*u}deg) rotateY(${dx*110*u}deg) rotateZ(${seed*45*u}deg) scale(${1-u*.58})`;
    tile.style.opacity=String(1-Math.pow(u,1.5));
   });
  },destroy:clear,
 };
}
