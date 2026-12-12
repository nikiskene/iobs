import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import type { VoiceSubmission } from '../../lib/voices';
export default function VoiceFrameToggle({row,onChanged}:{row:VoiceSubmission;onChanged:()=>void}){
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 const show=row.show_frame!==false;
 async function toggle(){setBusy(true);setError('');try{const result=await supabase.rpc('set_web_voice_frame',{p_id:row.id,p_show:!show});if(result.error)throw result.error;onChanged();}catch(e){setError((e as Error).message);}finally{setBusy(false);}}
 return <div className="voice-frame-setting"><button type="button" className="voice-link" disabled={busy} onClick={()=>void toggle()}>{busy?'Saving…':show?'Remove frame':'Add frame'}</button><p className="voice-help">{show?'IOBS frame shown over the thumbnail. Remove it if this clip already includes a frame.':'IOBS overlay removed. The original video and its own frame are unchanged.'}</p>{error&&<p role="alert" className="voice-error">{error}</p>}</div>;
}
