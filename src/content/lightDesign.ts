export type LightDesign = { paper:string; ink:string; accent:string; logoUrl:string; headlineFontUrl:string; bodyFontUrl:string };
export const defaultLightDesign:LightDesign={paper:'#faf9f5',ink:'#202d28',accent:'#345c48',logoUrl:'',headlineFontUrl:'',bodyFontUrl:''};
export function parseLightDesign(body?:string|null):LightDesign {
 try {
  const value=JSON.parse(body||'{}');
  const result={...defaultLightDesign};
  for(const key of ['paper','ink','accent'] as const) if(typeof value[key]==='string' && /^#[a-f0-9]{6}$/i.test(value[key])) result[key]=value[key];
  for(const key of ['logoUrl','headlineFontUrl','bodyFontUrl'] as const) if(typeof value[key]==='string' && /^https:\/\//i.test(value[key])) result[key]=value[key];
  return result;
 } catch {return {...defaultLightDesign};}
}
