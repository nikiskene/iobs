import { useEffect, type RefObject } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { curtainTransition, mosaicTransition } from './sceneTransitions';
gsap.registerPlugin(ScrollTrigger);

export function useSceneChoreography(root:RefObject<HTMLDivElement>,cinematic:boolean,motionless:boolean){
 useEffect(()=>{
  if(!cinematic||motionless||!root.current)return;
  const element=root.current;
  const proof=element.querySelector<HTMLElement>('.b-proof-surface')!,curtainLayer=element.querySelector<HTMLElement>('.b-curtain-layer')!;
  const rays=element.querySelector<HTMLElement>('.b-rays')!,mosaicLayer=element.querySelector<HTMLElement>('.b-mosaic-layer')!;
  const curtain=curtainTransition(proof,curtainLayer),mosaic=mosaicTransition(rays,mosaicLayer);
  const ctx=gsap.context(()=>{
   const opening=gsap.timeline({scrollTrigger:{id:'b-opening-story',trigger:'.b-opening-track',start:'top top',end:'bottom bottom',scrub:true,invalidateOnRefresh:true}});
   opening.to('.b-hero-copy',{yPercent:-115,autoAlpha:0,duration:.36,ease:'none'},0)
    .fromTo('.b-intro',{yPercent:100,autoAlpha:1,color:'#193f33'},{yPercent:0,autoAlpha:1,color:'#193f33',duration:.38,ease:'none'},.2)
    .to('.b-film',{yPercent:-103,duration:.28,ease:'none'},.4)
    .to('.b-hero-scrim',{yPercent:-103,duration:.28,ease:'none'},.4)
    .to('.b-intro',{color:'#193f33',duration:.17,ease:'none'},.51)
    .to('.b-hero-base',{color:'#193f33',duration:.17,ease:'none'},.51)
    .to('.b-hero-base',{autoAlpha:0,duration:.22,ease:'none'},.78)
    .to('.b-intro',{autoAlpha:0,duration:.22,ease:'none'},.78);
   ScrollTrigger.create({id:'b-proof-curtain',trigger:'.b-proof-track',start:'top top',end:'bottom bottom',onUpdate:self=>curtain.update(self.progress),onRefresh:self=>curtain.update(self.progress)});
   gsap.to('.b-principles > *',{opacity:0,ease:'none',scrollTrigger:{trigger:'.b-principles-track',start:'top -10%',end:'top -45%',scrub:true}});
   gsap.to('.b-principles', {autoAlpha:0,ease:'none',scrollTrigger:{id:'b-principles-exit',trigger:'.b-principles-track',start:'top -35%',end:'bottom bottom',scrub:true}});
   gsap.to('.b-perspective-image',{'--lens-scroll':1,ease:'none',scrollTrigger:{trigger:'.b-rays-track',start:'top 60%',end:'top -30%',scrub:true}});
   ScrollTrigger.create({id:'b-rays-mosaic',trigger:'.b-rays-track',start:'top top',end:'bottom bottom',onUpdate:self=>mosaic.update(self.progress),onRefresh:self=>mosaic.update(self.progress)});
  },root);
  let frame=0;const resize=new ResizeObserver(()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>ScrollTrigger.refresh());});resize.observe(element);
  return()=>{resize.disconnect();cancelAnimationFrame(frame);ctx.revert();curtain.destroy();mosaic.destroy();};
 },[root,cinematic,motionless]);
}
