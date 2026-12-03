import type { AwardSiteContent } from '../providers/AwardSiteContentProvider';
import type { Locale } from '../providers/LocaleProvider';

// The existing CMS table and permissions remain the single editorial source.
const sections = [
  ['light_hero', 'light_home', 'A different measure of success', 'Let’s change what the world celebrates as success.', 'Discover Beautiful Success', 'Success is not the problem. Our definition of it is.'],
  ['light_principle', 'light_home', 'The motto', 'The more successful it becomes, the better the world becomes.', 'A simple idea. A different perspective.', 'For humans. For non-humans. For society. For the planet. For what comes after us.'],
  ['light_principles', 'light_home', 'The five principles', 'A beautiful success starts with a better question.', 'Explore the principles', 'Five ways to consider the difference our success makes.'],
  ['light_stories', 'light_home', 'Acknowledgements', 'Beautiful Success already exists.', 'Explore acknowledgements', 'Discover the people and organizations changing what success makes possible.'],
  ['light_scale', 'light_home', 'Scales of impact', 'No snowflake in an avalanche…', 'Scale is not score.', 'Beautiful Success is not measured by how large it becomes.\nScale tells us how far it reaches.\nThe principles tell us whether it is beautiful.'],
  ['light_chapters', 'light_home', 'Around the world', 'A shared spirit. A local soul.', 'Meet our chapters', 'Different places. Shared questions. A growing community exploring what Beautiful Success means in practice.'],
  ['light_invitation', 'light_home', 'The invitation', 'What would you celebrate as success?', 'Make an acknowledgement', 'Recognize a contribution. Share a perspective. Help change what the world celebrates.'],
  ['light_question_offer', 'light_principles', 'What can I', 'offer', null, 'Instead of “What’s in it for me?”'],
  ['light_question_create', 'light_principles', 'What can I', 'create', null, 'Instead of “What do I need to protect?”'],
  ['light_question_echo', 'light_principles', 'What is my', 'influence', null, 'Instead of “Who knows me?”'],
  ['light_question_momentum', 'light_principles', 'What can my', 'assets', 'set in motion', 'Instead of “What do I have?”'],
  ['light_question_legacy', 'light_principles', 'What', 'outlasts', 'me', 'Beyond my life-achievement.'],
  ['light_footer', 'light_global', 'Institute of Beautiful Success', 'A better world, one Beautiful Success at a time.', null, null],
  ['light_navigation', 'light_navigation', 'The Institute', 'Principles', 'Acknowledgements', 'Chapters'],
  ['light_navigation_more', 'light_navigation', 'Insights', 'Contact', 'Log in', 'Menu'],
  ['light_scene_navigation', 'light_navigation', 'measure', 'principles', 'scale', 'Scroll to explore'],
  ['light_beyond_label', 'light_home', 'BEYOND', 'OUR WORLD', null, null],
  ['light_hero_claim', 'light_home', 'Hero claim', 'Not what you do counts - but what your doing does', null, null],
] as const;

export const LIGHT_NAV = [
  ['/about', 'light_navigation', 'label'], ['/principles', 'light_navigation', 'headline'],
  ['/acknowledgement', 'light_navigation', 'subheadline'], ['/chapters', 'light_navigation', 'body'],
  ['/thesis', 'light_navigation_more', 'label'],
] as const;

const arabic: Record<string, (string | null)[]> = {
 light_question_offer:['ماذا يمكنني أن','أقدم',null,'بدلاً من «ما الذي سأكسبه؟»'],
 light_question_create:['ماذا يمكنني أن','أصنع',null,'بدلاً من «ما الذي أحتاج إلى حمايته؟»'],
 light_question_echo:['ما هو','تأثيري',null,'بدلاً من «من يعرفني؟»'],
 light_question_momentum:['ماذا يمكن أن تحقق','مواردي','من حركة','بدلاً من «ماذا أملك؟»'],
 light_question_legacy:['ما الذي','يبقى','بعدي','أبعد من إنجاز حياتي.'],
 light_hero:['مقياس مختلف للنجاح','لنغيّر ما يحتفي به العالم بوصفه نجاحاً.','اكتشف النجاح الجميل','النجاح ليس المشكلة. تعريفنا له هو المشكلة.'],
 light_principle:['الشعار','كلما ازداد نجاحه، أصبح العالم أفضل.','فكرة بسيطة. منظور مختلف.','للبشر. ولغير البشر. وللمجتمع. وللكوكب. ولمن يأتي بعدنا.'],
 light_principles:['المبادئ الخمسة','النجاح الجميل يبدأ بسؤال أفضل.','استكشف المبادئ','خمس طرق للتأمل في الأثر الذي يصنعه نجاحنا.'],
 light_stories:['التقدير','النجاح الجميل موجود بالفعل.','استكشف قصص التقدير','اكتشف الأشخاص والمؤسسات الذين يغيّرون ما يمكن للنجاح أن يحققه.'],
 light_scale:['نطاقات الأثر','لا ندفة ثلج في انهيار ثلجي…','النطاق ليس درجة.','لا يُقاس النجاح الجميل بحجمه. النطاق يخبرنا إلى أي مدى يصل أثره. والمبادئ تخبرنا ما إذا كان جميلاً.'],
 light_chapters:['حول العالم','روح مشتركة. طابع محلي.','تعرّف على فروعنا','أماكن مختلفة وأسئلة مشتركة ومجتمع متنامٍ يستكشف معنى النجاح الجميل في الممارسة.'],
 light_invitation:['الدعوة','ما النجاح الذي ستحتفل به؟','قدّم تقديراً','كرّم مساهمة. شارك منظوراً. ساعد في تغيير ما يحتفي به العالم.'],
 light_footer:['معهد النجاح الجميل','عالم أفضل، نجاح جميل واحداً تلو الآخر.',null,null],
 light_navigation:['المعهد','المبادئ','التقدير','الفروع'],
 light_navigation_more:['رؤى','تواصل','تسجيل الدخول','القائمة'],
 light_scene_navigation:['المقياس','المبادئ','النطاق','مرر للاستكشاف'],
 light_beyond_label:['أبعد','من عالمنا',null,null],
 light_hero_claim:['عبارة الافتتاح','ليس ما تفعله هو المهم، بل ما يصنعه فعلك.',null,null],
};
export function translateLightText(text: string): string {
 for (const [key,,...copy] of sections) {
  const index=(copy as readonly (string | null)[]).indexOf(text);
  if(index>=0 && arabic[key]?.[index]) return arabic[key][index]!;
 }
 return text;
}

export function lightSiteDefaults(locale: Locale): AwardSiteContent[] {
  return sections.map(([content_key, section, label, headline, subheadline, body], index) => ({
    content_key, locale, section, label:locale==='ar'?arabic[content_key]?.[0] ?? label:label, headline:locale==='ar'?arabic[content_key]?.[1] ?? headline:headline, subheadline:locale==='ar'?arabic[content_key]?.[2] ?? subheadline:subheadline, body:locale==='ar'?arabic[content_key]?.[3] ?? body:body,
    media_url: null, media_path: null, display_order: 400 + index * 10, is_active: true,
  }));
}
