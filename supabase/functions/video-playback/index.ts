import { createClient } from 'npm:@supabase/supabase-js@2.57.4';
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
Deno.serve(async req => {
 const headers = {'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info','Access-Control-Allow-Methods':'POST, OPTIONS'};
 const reply = (data:unknown,status=200) => Response.json(data,{status,headers});
 if(req.method==='OPTIONS') return new Response(null,{headers});
 if(req.method!=='POST') return reply({error:'Method not allowed'},405);
 try {
  const reader=req.body?.getReader(); if(!reader) return reply({error:'Invalid request'},400);
  let raw=''; let size=0; const decoder=new TextDecoder();
  while(true){const {value,done}=await reader.read();if(done)break;size+=value.length;if(size>256){await reader.cancel();return reply({error:'Invalid request'},400);}raw+=decoder.decode(value,{stream:true});}
  raw+=decoder.decode();
  const {video_id}=JSON.parse(raw);
  if(typeof video_id!=='string'||!/^[0-9a-f-]{36}$/i.test(video_id)) return reply({error:'Invalid video'},400);
  const {data:video,error}=await db.from('app_videos').select('id,owner_id,published_at,review_state').eq('id',video_id).maybeSingle();
  if(error||!video?.published_at||video.review_state!=='approved') return reply({error:'Video unavailable'},404);
  const permission=await db.rpc('app_video_has_permission',{p_id:video_id});
  if(permission.error||!permission.data) return reply({error:'Video unavailable'},404);
  const prefix=`${video.owner_id.toLowerCase()}/${video.id.toLowerCase()}`;
  const [movie,thumbnail]=await Promise.all(['movie.mp4','thumbnail.jpg'].map(file=>db.storage.from('app-videos').createSignedUrl(`${prefix}/${file}`,300)));
  if(movie.error||thumbnail.error) return reply({error:'Video unavailable'},404);
  return reply({url:movie.data.signedUrl,thumbnail:thumbnail.data.signedUrl,expires_in:300});
 } catch {return reply({error:'Video unavailable'},400);}
});
