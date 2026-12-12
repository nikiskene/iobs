import { supabase } from './supabase';
export const VOICE_BUCKET='voice-videos';
export type VoiceEdit={start:number;end:number;thumbnail:number};
export type Voice={show_frame?:boolean;trim_start_seconds?:number;trim_end_seconds?:number|null;thumbnail_seconds?:number;poster_name?:string;deleted_at?:string|null;id:string;speaker_name:string;movie_path:string;thumbnail_path:string;published_at?:string};
export type VoiceSubmission={show_frame?:boolean;duration_seconds?:number;trim_start_seconds?:number;trim_end_seconds?:number|null;thumbnail_seconds?:number;poster_name?:string;deleted_at?:string|null;id:string;owner_id:string;speaker_name:string;movie_name:string;state:string;review_reason:string|null;created_at:string;admin_permission_note?:string|null;admin_permission_by?:string|null;admin_permission_at?:string|null;consent_kind?:'self'|'waiver'|'admin';waiver_id?:string|null};
export function voicePaths(row:VoiceSubmission):Voice {const root=`${row.owner_id}/${row.id}`;return {...row,movie_path:`${root}/${row.movie_name}`,thumbnail_path:`${root}/${row.poster_name||'thumbnail.jpg'}`};}
export async function voiceMedia(voice:Voice){
 const {data,error}=await supabase.storage.from(VOICE_BUCKET).createSignedUrls([voice.movie_path,voice.thumbnail_path],300);
 if(error||!data?.[0]?.signedUrl||!data?.[1]?.signedUrl)throw new Error('This film is currently unavailable.');
 return {movie:data[0].signedUrl,poster:data[1].signedUrl};
}
export async function frameFromVideo(video:HTMLVideoElement){
 if(video.readyState<2||!video.videoWidth)throw new Error('Wait for the video preview before selecting its still.');
 const canvas=document.createElement('canvas'),scale=Math.min(1,720/video.videoWidth);
 canvas.width=Math.round(video.videoWidth*scale);canvas.height=Math.round(video.videoHeight*scale);
 canvas.getContext('2d')!.drawImage(video,0,0,canvas.width,canvas.height);
 return new Promise<Blob>((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('The still image could not be created.')),'image/jpeg',.85));
}
export function movieName(type:string,name=''){
 if(type.startsWith('video/webm')||/\.webm$/i.test(name))return 'movie.webm';
 if(type==='video/quicktime'||/\.mov$/i.test(name))return 'movie.mov';
 if(type.startsWith('video/mp4')||/\.mp4$/i.test(name))return 'movie.mp4';
 throw new Error('Please use an MP4, WebM or MOV video.');
}

export type SignedVoiceWaiver={id:string;full_name:string;email:string;signed_at:string;legal_version:string;legal_text?:string;signature_path?:string};
export const VOICE_ADMIN_FIELDS='id,owner_id,speaker_name,movie_name,state,review_reason,created_at,consent_kind,waiver_id,duration_seconds,trim_start_seconds,trim_end_seconds,thumbnail_seconds,poster_name,deleted_at,admin_permission_note,admin_permission_by,admin_permission_at,show_frame';

export async function saveVoiceEdit(id:string,edit:VoiceEdit,poster='thumbnail.jpg'){const {error}=await supabase.rpc('edit_web_voice',{p_id:id,p_start:edit.start,p_end:edit.end,p_thumbnail:edit.thumbnail,p_poster:poster});if(error)throw error;}
