import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { gsap } from 'gsap';

type Props = {active:number;visited:number[];still:boolean;onSelect:(n:number)=>void;entered:boolean};

// A broad, twisted ribbon, folded back toward the shared centre. Five ribbons
// form the complete object. Closed surfaces give the edges real thickness.
function ribbonGeometry(){
 const steps=96,across=12,vertices:number[]=[],indices:number[]=[];
 for(let side=0;side<2;side++)for(let i=0;i<=steps;i++)for(let j=0;j<=across;j++){
  const u=i/steps,v=(j/across-.5)*2,a=(u-.5)*1.02;
  const r=.4+1.72*Math.pow(Math.sin(Math.PI*u),.8),twist=u*Math.PI*1.45-.5;
  const width=.48*(.5+.5*Math.sin(Math.PI*u));
  const offset=v*width*Math.cos(twist),height=v*width*Math.sin(twist);
  vertices.push(r*Math.cos(a)-Math.sin(a)*offset,-.16+1.0*Math.sin(2*Math.PI*u)+height+(side===0?.025:-.025),r*Math.sin(a)+Math.cos(a)*offset);
 }
 const layer=(steps+1)*(across+1);
 for(let side=0;side<2;side++)for(let i=0;i<steps;i++)for(let j=0;j<across;j++){
  const a=side*layer+i*(across+1)+j,b=a+1,c=a+across+1,d=c+1;
  if(side===0)indices.push(a,c,b,b,c,d);else indices.push(a,b,c,b,d,c);
 }
 const edge=(a:number,b:number)=>indices.push(a,b,a+layer,b,b+layer,a+layer);
 for(let i=0;i<steps;i++){edge(i*(across+1),(i+1)*(across+1));edge((i+1)*(across+1)+across,i*(across+1)+across);}
 for(let j=0;j<across;j++){edge(j+1,j);edge(steps*(across+1)+j,steps*(across+1)+j+1);}
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setIndex(indices);geometry.computeVertexNormals();return geometry;
}

export default function Pentad({active,visited,still,onSelect,entered}:Props){
 const host=useRef<HTMLDivElement>(null);
 const api=useRef<{select:(n:number,entry:boolean)=>void;visit:(v:number[])=>void}>();
 const latest=useRef({active,visited,entered});latest.current={active,visited,entered};
 const [failed,setFailed]=useState(false);
 useEffect(()=>{
  if(still||!host.current)return;
  const el=host.current;let renderer:THREE.WebGLRenderer;
  try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});}catch{setFailed(true);return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;el.appendChild(renderer.domElement);
  const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(33,1,.1,40);camera.position.set(5,4.5,6.8);camera.lookAt(0,0,0);
  const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment(),env=pmrem.fromScene(room,.05);scene.environment=env.texture;scene.environmentIntensity=.8;
  const scrollRig=new THREE.Group();scene.add(scrollRig);
  const pointerRig=new THREE.Group();scrollRig.add(pointerRig);
  const object=new THREE.Group();object.rotation.x=.1;pointerRig.add(object);
  const geometry=ribbonGeometry();const leaves:THREE.Group[]=[],materials:THREE.MeshPhysicalMaterial[]=[];
  for(let i=0;i<5;i++){
   const leaf=new THREE.Group();leaf.rotation.y=i*Math.PI*2/5;object.add(leaf);leaves.push(leaf);
   const mat=new THREE.MeshPhysicalMaterial({color:0xd9e4dc,metalness:.45,roughness:.27,clearcoat:.65,clearcoatRoughness:.22,side:THREE.DoubleSide,transparent:true});materials.push(mat);
   const mesh=new THREE.Mesh(geometry,mat);mesh.userData.principle=i;mesh.castShadow=true;mesh.receiveShadow=true;leaf.add(mesh);
  }
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.ShadowMaterial({opacity:.055}));floor.rotation.x=-Math.PI/2;floor.position.y=-1.52;floor.receiveShadow=true;scene.add(floor);
  const contactCanvas=document.createElement('canvas');contactCanvas.width=128;contactCanvas.height=128;
  const context=contactCanvas.getContext('2d')!;const gradient=context.createRadialGradient(64,64,3,64,64,64);gradient.addColorStop(0,'rgba(22,57,38,.18)');gradient.addColorStop(1,'rgba(22,57,38,0)');context.fillStyle=gradient;context.fillRect(0,0,128,128);
  const contactTexture=new THREE.CanvasTexture(contactCanvas);const contact=new THREE.Mesh(new THREE.PlaneGeometry(5.2,4.2),new THREE.MeshBasicMaterial({map:contactTexture,transparent:true,depthWrite:false}));contact.rotation.x=-Math.PI/2;contact.position.y=-1.51;scene.add(contact);
  const key=new THREE.DirectionalLight(0xfffaf4,4);key.position.set(-3,7,5);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-5;key.shadow.camera.right=5;key.shadow.camera.top=5;key.shadow.camera.bottom=-5;key.shadow.bias=-.0003;key.shadow.normalBias=.035;key.shadow.radius=5;scene.add(key);
  const fill=new THREE.DirectionalLight(0xe4f0e9,1.2);fill.position.set(4,1,-3);scene.add(fill);scene.add(new THREE.AmbientLight(0xffffff,.5));
  // Keep the composition steady; pointer movement and explicit principle
  // selection each have their own rotation group.
  scrollRig.rotation.set(-.04,-.2,0);
  scrollRig.scale.setScalar(1);
  let selected=latest.current.active,seen=latest.current.visited;
  const select=(n:number,entry:boolean)=>{
   selected=n;
   const desired=-n*Math.PI*2/5+.7;const current=object.rotation.y;const nearest=current+THREE.MathUtils.euclideanModulo(desired-current+Math.PI,Math.PI*2)-Math.PI;
   gsap.to(object.rotation,{y:nearest,duration:1.35,ease:'power3.inOut',overwrite:true});
   leaves.forEach((leaf,i)=>{
    const angle=i*Math.PI*2/5;const spread=entry?(n===1?.58:n===0?.25:.09):0;
    const offering=entry&&n===0&&i===n?.42:0;
    gsap.to(leaf.position,{x:Math.cos(angle)*(spread+offering),y:i===n?(entry?.42:.08):0,z:Math.sin(angle)*(spread+offering),duration:1.6,ease:'power3.inOut',overwrite:true});
    gsap.to(leaf.rotation,{x:entry&&n===1?-.22:0,z:entry&&n===1?.14:0,duration:1.6,ease:'power3.inOut',overwrite:true});
    gsap.to(materials[i],{opacity:entry&&n===4&&i===n?.12:1,duration:entry&&n===4?2.8:.7,overwrite:true});
    const color=new THREE.Color(i===n?0xe9aebe:seen.includes(i)?0xd8e7dc:0xc9d9cf);gsap.to(materials[i].color,{r:color.r,g:color.g,b:color.b,duration:.85,overwrite:true});
   });
  };
  api.current={select,visit:(v)=>{seen=v;select(selected,latest.current.entered);}};select(selected,latest.current.entered);
  const resize=()=>{const {width,height}=el.getBoundingClientRect();renderer.setSize(width,height);camera.aspect=width/height;camera.updateProjectionMatrix();};const ro=new ResizeObserver(resize);ro.observe(el);resize();
  const pointerX=gsap.quickTo(pointerRig.rotation,'x',{duration:.45,ease:'power3.out'}),pointerY=gsap.quickTo(pointerRig.rotation,'y',{duration:.45,ease:'power3.out'});
  const follow=(e:PointerEvent)=>{if(e.pointerType==='touch')return;const rect=el.getBoundingClientRect();pointerX(-((e.clientY-rect.top)/rect.height-.5)*.4);pointerY(((e.clientX-rect.left)/rect.width-.5)*.55);};
  const leave=()=>{pointerX(0);pointerY(0);};
  const raycaster=new THREE.Raycaster();const pointer=new THREE.Vector2();
  let down=false,startX=0,startY=0;
  const start=(e:PointerEvent)=>{down=true;startX=e.clientX;startY=e.clientY;};
  const end=(e:PointerEvent)=>{
   if(!down)return;down=false;const dx=e.clientX-startX,dy=e.clientY-startY;
   if(Math.abs(dx)>30&&Math.abs(dx)>Math.abs(dy)){onSelect((latest.current.active+(dx<0?1:4))%5);return;}
   if(Math.hypot(dx,dy)>10)return;
   const rect=el.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)return;
   pointer.set((e.clientX-rect.left)/rect.width*2-1,-((e.clientY-rect.top)/rect.height)*2+1);scene.updateMatrixWorld(true);raycaster.setFromCamera(pointer,camera);
   const hit=raycaster.intersectObjects(object.children,true)[0];const next=hit?.object.userData.principle;
   onSelect(typeof next==='number'?next:(latest.current.active+1)%5);
  };
  el.addEventListener('pointerdown',start);el.addEventListener('pointermove',follow);el.addEventListener('pointerleave',leave);window.addEventListener('pointerup',end);
  let visible=false,lost=false,frame=0;const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;});io.observe(el);
  const contextLost=(e:Event)=>{e.preventDefault();lost=true;renderer.domElement.style.display='none';setFailed(true);};renderer.domElement.addEventListener('webglcontextlost',contextLost);
  const startTime=performance.now();const tick=()=>{frame=requestAnimationFrame(tick);if(!visible||document.hidden||lost)return;const t=(performance.now()-startTime)/1000;
   object.position.y=Math.sin(t*.6)*.035;
   if(latest.current.entered&&selected===2)leaves.forEach((l,i)=>{l.position.y=Math.sin(t*1.4-i*.7)*.075+(i===selected?.32:0);});
   if(latest.current.entered&&selected===3){object.rotation.y+=.0012;leaves.forEach((l,i)=>{l.rotation.x=Math.sin(t*.8+i)*.12;});}
   if(latest.current.entered&&selected===2)materials.forEach((m,i)=>{m.emissive.set(0x9ebfaa);m.emissiveIntensity=Math.max(0,Math.sin(t*1.4-i*.8))*.22;});
   else materials.forEach(m=>{m.emissiveIntensity=0;});
   renderer.render(scene,camera);
  };tick();
  return()=>{cancelAnimationFrame(frame);io.disconnect();ro.disconnect();el.removeEventListener('pointerdown',start);el.removeEventListener('pointermove',follow);el.removeEventListener('pointerleave',leave);gsap.killTweensOf(pointerRig.rotation);window.removeEventListener('pointerup',end);renderer.domElement.removeEventListener('webglcontextlost',contextLost);gsap.killTweensOf(object.rotation);leaves.forEach(l=>{gsap.killTweensOf(l.position);gsap.killTweensOf(l.rotation);});materials.forEach(m=>{gsap.killTweensOf(m.color);gsap.killTweensOf(m);m.dispose();});geometry.dispose();contact.geometry.dispose();(contact.material as THREE.Material).dispose();contactTexture.dispose();floor.geometry.dispose();(floor.material as THREE.Material).dispose();env.dispose();room.dispose();pmrem.dispose();key.shadow.dispose();renderer.dispose();renderer.domElement.remove();api.current=undefined;};
 },[still,onSelect]);
 useEffect(()=>{api.current?.select(active,entered);},[active,entered]);
 useEffect(()=>{api.current?.visit(visited);},[visited]);
 return <div ref={host} className="b-pentad" aria-hidden="true">{(still||failed)&&<img src="/cinematic/principles-still.svg" alt=""/>}</div>;
}
