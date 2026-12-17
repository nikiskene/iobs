import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import type { VoiceSubmission } from '../../lib/voices';
export default function VoiceSpeakerName({row,onChanged}:{row:VoiceSubmission;onChanged:()=>void}){
 const [name,setName]=useState(row.speaker_name),[busy,setBusy]=useState(false),[error,setError]=useState('');
 async function save(){setBusy(true);setError('');try{const result=await supabase.rpc('set_web_voice_name',{p_id:row.id,p_name:name});if(result.error)throw result.error;onChanged();}catch(e){setError((e as Error).message);}finally{setBusy(false);}}
 return <div><label>Public speaker name<input value={name} maxLength={120} disabled={busy} onChange={event=>setName(event.target.value)}/></label><p className="voice-help">This name appears in the gallery. The signed waiver keeps its original name. Saving updates the name without uploading the clip again.</p><button type="button" disabled={busy||!name.trim()||name.trim()===row.speaker_name} onClick={()=>void save()}>{busy?'Saving…':'Save speaker name'}</button>{error&&<p role="alert" className="voice-error">{error}</p>}</div>;
}
