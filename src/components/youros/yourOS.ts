export type YourOSAnswers = { subject:'individual'|'organization'; activity:'product'|'service'|'administration'|'other'; doing:string; special:string; proud:string };
export type IdentitySuggestion = { framework:string; statement:string; why:string };
export type SavedIdentity = {id:string;statement:string;framework:string;answers:YourOSAnswers;updated_at:string};
export type IdentityDraft = {answers:YourOSAnswers;suggestions:IdentitySuggestion[];selected:number;statement:string;request_id:string;save_id:string;owner?:string;step:number;previous:string[]};
export const emptyIdentityDraft = ():IdentityDraft => ({answers:{subject:'individual',activity:'other',doing:'',special:'',proud:''},suggestions:[],selected:0,statement:'',request_id:crypto.randomUUID(),save_id:crypto.randomUUID(),step:0,previous:[]});
const key='iobs-youros-draft-v1';
export function readIdentityDraft():IdentityDraft {
 try { const row=JSON.parse(sessionStorage.getItem(key)||'null'); if(row&&['individual','organization'].includes(row.answers?.subject)&&['product','service','administration','other'].includes(row.answers?.activity)&&['doing','special','proud'].every(k=>typeof row.answers[k]==='string'&&row.answers[k].length<=320)&&Array.isArray(row.suggestions)&&row.suggestions.length<=3&&row.suggestions.every((s:IdentitySuggestion)=>typeof s.statement==='string'&&typeof s.why==='string'&&typeof s.framework==='string')&&Number.isInteger(row.step)&&row.step>=0&&row.step<=3&&typeof row.statement==='string'&&row.statement.length<=500&&typeof row.request_id==='string'&&typeof row.save_id==='string'&&Array.isArray(row.previous))return row; } catch { /* Invalid drafts never block the creator. */ }
 return emptyIdentityDraft();
}
export function persistIdentityDraft(value:IdentityDraft) { try { sessionStorage.setItem(key,JSON.stringify(value)); }catch { /* The live form still works without browser storage. */ } }
export const validAnswer=(value:string)=>value.trim().length>=2&&value.trim().length<=320;
