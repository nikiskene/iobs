import {beautifulSuccessIntroduction,milestoneDefaults} from './beautifulSuccess';
import cmsSourceAudit from './cmsSourceAudit.json';
import type { AwardSiteContent } from '../providers/AwardSiteContentProvider';
import type { Locale } from '../providers/LocaleProvider';
import { principles, rays } from '../components/cinematic/content';
import { instituteEditorial, principleEditorial } from './quietEditorial';
import { homepageImageDefaults } from './homepageImages';
import { chapterManifestoEntries } from './chapterManifesto';

export type HomeField = 'label'|'headline'|'subheadline'|'body'|'media_url'|'media_path';
export type HomeEntry = {key:string;group:string;title:string;anchor:string;kind:'hero'|'heading'|'reading'|'principle'|'ray'|'action'|'image'|'footer'|'copy'|'milestone'|'chapter';fields:Partial<Record<HomeField,string>>;row:AwardSiteContent};
const entries:HomeEntry[]=[];
function add(key:string,group:string,title:string,anchor:string,kind:HomeEntry['kind'],copy:Partial<Record<HomeField,string|null>>,fields:HomeEntry['fields']){
 const row:AwardSiteContent={content_key:key,locale:'en',section:'homepage_current',label:null,headline:null,subheadline:null,body:null,media_url:null,media_path:null,display_order:4000+entries.length,is_active:true,...copy};
 entries.push({key,group,title,anchor,kind,fields,row});
}
const headingFields={label:'Section label',headline:'Heading',body:'Introduction'};
add('light_hero','Opening','Ocean opening','b1-title','hero',{label:'The Institute of Beautiful Success',headline:'A different\nmeasure of success.',body:'The more successful it becomes,\nthe better the world becomes.',subheadline:'A different perspective'}, {label:'Eyebrow',headline:'Main heading',body:'Statement',subheadline:'Scroll invitation',media_url:'Ocean video URL (HTTPS)',media_path:'Poster image URL (HTTPS)'});
export const homeSections=[
 ['institute','light_home_institute','The Institute','Success is not the problem.\nOur definition of it is.','Not what you do counts. What your doing does.'],
 ['acknowledgements','light_stories','Acknowledgements','Beautiful Success\nalready exists.','People and organizations worth a closer look. Community nominations, in their own words.'],
 ['festival','light_home_festival','The Festival','Three days.\nA new way to celebrate.','Dubai World Trade Centre · September 2027'],
 ['milestones','light_home_milestones','What comes next','A beginning.\nA growing movement.','Our planned milestones. A shared ambition, taking shape.'],
 ['principles','light_principles','Five principles','A better\nquestion.','Five ways to consider what success makes possible. Choose one. Give it your attention.'],
 ['rays','light_scale','Seven rays','How far\ndoes it reach?','Scale is not score. A different perspective can begin close to home.'],
 ['chapters','light_chapters','Chapters','A shared spirit.\nA local soul.','Different places. Shared questions. Explore the Institute around the world.'],
 ['voices','light_home_voices','Voices','A world\nof perspectives.','What is your definition of Beautiful Success? Different lives. In their own words.'],
 ['youros','light_home_youros','YourOS','What do you want\nto be known for?','Four questions. Three possible identities. A place to begin with yourself.'],
 ['invitation','light_home_invitation','An invitation','Help shape\nBeautiful Success.','A contribution to recognise. A chapter to open. A conversation that starts something.'],
 ['partners','light_home_partners','Founding partners','Our founding partners.',''],
] as const;
for(const [id,key,label,headline,body]of homeSections)add(key,label,`${label} introduction`,id,'heading',{label,headline,body},id==='partners'?{headline:'Founding partners heading'}:headingFields);
const markdown=(parts:{heading:string;paragraphs:string[]}[])=>parts.map(p=>`## ${p.heading}\n\n${p.paragraphs.join('\n\n')}`).join('\n\n');
for(const [index,id] of ['introduction','approach','invitation'].entries())add(`light_home_institute_${id}`,'The Institute',['About','What makes success beautiful?','An invitation'][index],'institute','reading',{
 label:['About','What makes success beautiful?','An invitation'][index],headline:['About.','What makes success beautiful?','An invitation.'][index],subheadline:['The more successful it becomes, the better the world becomes.','Five principles. Seven rays. A different way to look at what success makes possible.','Notice a contribution. Bring its story into view.'][index],body:markdown(instituteEditorial[id])}, {label:'Index label',headline:'Reading heading',subheadline:'Lead sentence',body:'Full reading (Markdown)'});
add('light_home_institute_team','The Institute','Team','institute','reading',{label:'Team',headline:'Team.',subheadline:'The people behind the Institute.',body:'Meet the founders, team, chapter heads and advisers shaping the Institute of Beautiful Success.'},{label:'Index label',headline:'Reading heading',subheadline:'Lead sentence',body:'Full reading (Markdown)'});
add('light_home_institute_chapters','The Institute','An invitation · chapters','institute','copy',{body:'Join a chapter near you, or help open a chapter where you live. Bring Beautiful Success into your community.'},{body:'Chapter invitation'});
const contrasts=['Instead of “What’s in it for me?”','Instead of “What do I need to protect?”','Instead of “Who knows me?”','Instead of “What do I have?”','Beyond my life-achievement.'];
for(const [index,p]of principles.entries()){
 const id=p.name.toLowerCase(),name=p.name[0]+p.name.slice(1).toLowerCase();
 add(`light_question_${id}`,'Principles page',`${String(index+1).padStart(2,'0')} · ${name}`,'principles','principle',{label:name,headline:p.question,subheadline:contrasts[index],body:p.body.replace(/\bthey\b/g,'you').replace(/\btheir\b/g,'your')},{label:'Descriptor',headline:'Main question',subheadline:'Shift / contrast line',body:'Explanation'});
 const r=principleEditorial[id];
 add(`light_home_reading_${id}`,'Principles page',`${name} · full reading`,'principles','reading',{headline:`Explore ${name}`,body:`${markdown(r.parts)}\n\n## A few questions to sit with\n\n${r.questions.map(q=>`- ${q}`).join('\n')}\n\n## ${r.research.title}\n\n${r.research.citation}\n\n${r.research.finding}\n\n${r.research.limit}\n\n[Read the study](${r.research.url})\n\nRelated evidence, not a validation of the five principles. Beautiful Success is the Institute’s framework for reflection and discussion.`},{headline:'Reading heading',body:'Full reading and research (Markdown)'});
}
const rayNotes=['Your own life is part of the picture. Consider what your ambitions make possible for your health, relationships and sense of purpose.','Think about the people who share your everyday world. A contribution can change what is possible in one place without needing to reach everywhere.','Look at the people working alongside you. Whose capabilities grow through what you achieve together?','Consider the organization as part of a larger world: its customers, suppliers, workers and the places it depends on.','Look beyond an organization to the society around it. Who shares in the opportunities being created, and who is left out?','Consider consequences across borders, for people and non-human life. Distance does not remove a consequence from the picture.','Ambition can reach beyond Earth. Ask what responsibilities travel with it, and what future generations might inherit.'];
for(const [index,[label,headline,subheadline]]of rays.entries())add(`light_home_ray_${index+1}`,'Principles page',`${index+1} · ${label}`,'rays','ray',{label,headline,subheadline,body:rayNotes[index]},{label:'Ray name',headline:'Statement',subheadline:'Reflection question',body:'Explanation'});
add('light_footer','Navigation & footer','Footer statement','footer','footer',{headline:'Not what you do counts.\nWhat your doing does.',label:'Institute of Beautiful Success'},{headline:'Statement',label:'Copyright name'});
add('light_home_header','Navigation & footer','Header statement','b1-title','copy',{headline:'A different measure of success.'},{headline:'Header statement'});
add('light_home_ack_card','Acknowledgements','Acknowledgement card labels','acknowledgements','copy',{label:'A community acknowledgement',headline:'Read the story',subheadline:'Open nomination & vote'},{label:'Eyebrow',headline:'Expand button',subheadline:'Nomination link'});
add('light_home_voice_card','Voices','Voice card labels','voices','copy',{label:'A world of perspectives',body:'One voice. A different way of seeing success.'},{label:'Eyebrow',body:'Caption'});
for(const [id,,label]of homeSections)add(`light_home_nav_${id}`,'Navigation & footer',`${label} · menu label`,id,'copy',{headline:id==='principles'?'Principles':id==='rays'?'Rays':label},{headline:'Menu label'});
export const homeActions=[
 ['institute_team','Meet the team','/team','institute'],['institute_chapters','Join or open a chapter','/chapters','institute'],['institute_submission','Submit a success','/nominate','institute'],
 ['feature_rays','More information','/principles#rays','rays'],['feature_voices','View more','/voices','voices'],['feature_chapters','Visit chapters','/chapters','chapters'],['feature_principles','Learn more','/principles','principles'],['feature_acknowledgements','View acknowledgements','/acknowledgement','acknowledgements'],
 ['institute_practice','See it in practice','#acknowledgements','institute'],['institute_principles','Explore the five principles','#principles','institute'],['institute_acknowledgements','Explore the acknowledgements','/acknowledgement','institute'],['institute_nominate','Make an acknowledgement','/acknowledgement/nominate','institute'],
 ['ack_collection','The full collection','/acknowledgement','acknowledgements'],['ack_nominate','Who would you acknowledge?','/acknowledgement/nominate','acknowledgements'],['ray_principles','Consider it through the principles','#principles','rays'],['chapter','Meet the chapter','/chapters','chapters'],
 ['voices_all','View all perspectives','/voices','voices'],['voices_record','Add your voice','/voices#record','voices'],['youros','Explore YourOS','/youros','youros'],['login','Sign in','/login?returnTo=%2F%23profile','profile'],
 ['onepage','IOBS in one page','/1p','footer'],['partners','Partners','/partners','footer'],['contact','A conversation?','/contact','footer'],['legal','Legal','/legal','footer'],['top','Back to the ocean ↑','#b1-title','footer'],
] as const;
for(const [id,headline,subheadline,anchor]of homeActions)add(`light_home_action_${id}`,'Links & buttons',headline,anchor,'action',{headline,subheadline},{headline:'Link text',subheadline:'Destination'});
for(const row of homepageImageDefaults)entries.push({key:row.content_key,group:'Photography',title:row.headline!,anchor:row.content_key.includes('institute')?'institute':row.content_key.replace('light_home_image_',''),kind:'image',fields:{subheadline:'Image description (alt text)',body:'Caption / photo credit',media_url:'Image'},row});
add('light_home_member_profile','Your place here','Signed-in welcome','profile','copy',{label:'Your place here',headline:'Welcome back,\n{name}.',body:'Your profile, conversations and contributions.'},{headline:'Welcome heading (use {name})',body:'Introduction'});
add('light_home_beau_signedout','Your Beautiful Success Guide','Your Beautiful Success Guide · signed out','beau','copy',{headline:'Sign in to Your Beautiful Success Guide',subheadline:'/login?returnTo=%2F%23beau',body:'Think through a question with Your Beautiful Success Guide, an AI tool for exploring your choices through the five principles. Your conversation will appear right here.\n\nSign in with an account approved for Your Beautiful Success Guide to begin. Your conversations remain private.'},{headline:'Sign-in link',subheadline:'Sign-in destination',body:'Full introduction'});
add('light_home_beau_pending','Your Beautiful Success Guide','Your Beautiful Success Guide · awaiting access','beau','copy',{headline:'Ask about Your Beautiful Success Guide access',subheadline:'/contact',body:'Your Beautiful Success Guide access needs to be approved by an administrator. Once your account has access, your conversations will open here.'},{headline:'Contact link',subheadline:'Contact destination',body:'Full introduction'});
add('light_home_action_member_profile','Links & buttons','Open your profile','profile','action',{headline:'Open your profile',subheadline:'/dashboard/profile'},{headline:'Link text',subheadline:'Destination'});
add('light_home_nav_beau','Navigation & footer','Your Beautiful Success Guide · menu label','b1-title','copy',{headline:'Your Beautiful Success Guide'},{headline:'Menu label'});
add('light_home_nav_acknowledgement','Navigation & footer','Acknowledgement · menu label','b1-title','copy',{headline:'Acknowledgement'},{headline:'Menu label'});
add('light_home_strategic_partners','Founding partners','Strategic partners heading','partners','copy',{headline:'Our Strategic Partners'},{headline:'Strategic partners heading'});
add('light_home_territory','The Institute','A territory we can shape · left column','institute','copy',{
 headline:'A territory we can shape.',
 body:'As technology takes on more tasks and decisions, defending what it cannot yet do gives us a boundary with an expiry date. Our territory is how we act: how we build, how we treat people, how we use technology, and what our choices make possible.\n\nThe five principles give that territory substance. The question is what our doing does.'
},{headline:'Territory heading',body:'Territory paragraphs (separate with a blank line)'});
for(const [id,label,destination]of [['team','TEAM','/team'],['principles','PRINCIPLES','/principles'],['voices','VOICES','/voices'],['award','AWARD','/award']])add(`light_home_action_institute_nav_${id}`,'The Institute',`${label} · introduction link`,'institute','action',{headline:label,subheadline:destination},{headline:'Link text',subheadline:'Destination'});
add('light_home_manifesto','The Institute','What we celebrate · right column','institute','copy',{body:beautifulSuccessIntroduction},{body:'Approved introduction'});
add('light_home_festival_copy','Festival','Festival introduction','festival','copy',{label:'Planned · September 2027',body:'A gathering for people who are changing what success makes possible. Three days to discover, experience and celebrate Beautiful Success.'},{label:'Status and date',body:'Festival introduction'});
for(const [id,label,headline,body]of [
 ['1','Day 01','The exhibition.','Exhibit Beautiful Success. Discover the ideas, organisations and contributions helping people and the living world thrive.'],
 ['2','Day 02','The show.','Talks. A fashion show. A digital magician. Future insights. A DJ. A day of imagination, ideas and celebration.'],
 ['3','Day 03','The exclusive gala.','An exclusive gala where the Beautiful Success Awards are presented. A celebration of achievements that make a difference.'],
])add(`light_home_festival_day_${id}`,'Festival',`Day ${id} · programme`,'festival','copy',{label,headline,body},{label:'Day label',headline:'Programme title',body:'Programme'});
for(const [id,headline,url]of [
 ['beautiful','Beautiful Success','https://bunfdlazirfheomhvjdz.supabase.co/storage/v1/object/public/homepage-media/logo/Beautiful%20Success%20neg.png'],
 ['festival','Festival','https://bunfdlazirfheomhvjdz.supabase.co/storage/v1/object/public/homepage-media/logo/Festival.png'],
])add(`light_home_festival_logo_${id}`,'Festival',`${headline} · artwork`,'festival','image',{media_url:url,subheadline:headline},{media_url:'Artwork',subheadline:'Image description (alt text)',body:'Artwork credit'});
for(const [index,[id,label,headline,body]]of milestoneDefaults.entries()){add(`light_home_milestone_${id}`,'Milestones',headline,'milestones','milestone',{label,headline,subheadline:'Planned',body},{label:'Year',headline:'Milestone',subheadline:'Status',body:'Details (shared with the onepager)'});entries[entries.length-1].row.display_order=10+index*10;}
for(const [id,headline,destination,anchor]of [
 ['festival','Talk to us about the festival','/contact','festival'],['festival_discover','Discover the gathering','#festival','institute'],['closing','Help shape Beautiful Success','/contact','invitation'],
])add(`light_home_action_${id}`,'Links & buttons',headline,anchor,'action',{headline,subheadline:destination},{headline:'Link text',subheadline:'Destination'});
export const retiredHomepageKeys=new Set(['light_home_nav_festival','light_home_nav_milestones','light_home_nav_invitation','light_home_nav_partners','light_home_beau','light_home_profile','light_home_beau_signedout','light_home_beau_pending','light_home_member_profile','light_home_image_beau','light_home_action_member_profile','light_home_action_institute_nominate','light_home_nav_profile','light_home_nav_rays','light_home_nav_acknowledgements','light_home_action_ray_principles','light_home_ack_card','light_home_voice_card','light_home_action_ack_collection','light_home_action_ack_nominate','light_home_action_chapter','light_home_action_voices_all','light_home_action_voices_record','light_home_image_chapters']);
entries.push(...chapterManifestoEntries);
export const homepagePreservedEntryMap=new Map(entries.map(entry=>[entry.key,entry]));
export const homepageEntries=entries.filter(entry=>!retiredHomepageKeys.has(entry.key));
export const homepageEntryMap=new Map(homepageEntries.map(entry=>[entry.key,entry]));
export function homepageDefaults(locale:Locale):AwardSiteContent[]{return entries.map(entry=>({...entry.row,locale}));}
export function isHomepageKey(key:string){return homepageEntryMap.has(key);}
export function isPreviousHomepageKey(key:string){return retiredHomepageKeys.has(key)||cmsSourceAudit.archivedPageTextKeys.includes(key)||/^hero_/.test(key)||/^v3_/.test(key)||['site_claim','principle','judging_intro','voices_intro','founding_edition','light_principle','light_invitation','light_scene_navigation','light_beyond_label','light_hero_claim'].includes(key);}

export const homeOrderKey=(key:string)=>`experience_order_${key}`;
export function homeSectionOrder(key:string,get:(key:string)=>AwardSiteContent|undefined){return get(homeOrderKey(key))?.display_order??homeSections.findIndex(([,slot])=>slot===key)*10;}
