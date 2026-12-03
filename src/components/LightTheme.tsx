import { useLocation } from 'react-router-dom';
import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { useAwardSiteContent } from '../providers/AwardSiteContentProvider';
import { parseLightDesign } from '../content/lightDesign';
export default function LightTheme({children}:{children:ReactNode}) {
 const {get}=useAwardSiteContent();
 const legacy = useLocation().pathname === '/';
 const design=useMemo(()=>parseLightDesign(get('light_design')?.body),[get]);
 const [fonts,setFonts]=useState<Record<string,string>>({});
 useEffect(()=>{
  let active=true;
  const loaded:FontFace[]=[];
  setFonts({});
  for(const [key,url,name] of [['headline',design.headlineFontUrl,'IOBS Custom Headline'],['body',design.bodyFontUrl,'IOBS Custom Body']]) {
   if(!url) continue;
   const face=new FontFace(name,`url(${JSON.stringify(url)})`);
   void face.load().then(font=>{if(active){document.fonts.add(font);loaded.push(font);setFonts(current=>({...current,[key]:`'${name}'`}));}}).catch(()=>{});
  }
  return ()=>{active=false;loaded.forEach(font=>document.fonts.delete(font));};
 },[design.headlineFontUrl,design.bodyFontUrl]);
 const style={'--paper':design.paper,'--ink':design.ink,'--accent':design.accent,'--headline-font':fonts.headline||"'Cormorant Garamond', Georgia, serif",'--body-font':fonts.body||"'DM Sans', system-ui, sans-serif"} as CSSProperties;
 return <div className={legacy ? 'iobs-legacy' : 'iobs-light'} style={legacy ? undefined : style}>{children}</div>;
}
