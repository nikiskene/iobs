import type { HomeEntry, HomeField } from './homepageSchema';
import type { AwardSiteContent } from '../providers/AwardSiteContentProvider';

export const chapterPrincipleIds = ['offer', 'create', 'echo', 'momentum', 'legacy'] as const;
export type ChapterPrincipleId = typeof chapterPrincipleIds[number];
export const chapterManifestoGroup = 'Chapters page';
const entries: HomeEntry[] = [];

function add(key: string, title: string, anchor: string, copy: Partial<AwardSiteContent>, fields: Partial<Record<HomeField, string>>) {
  const row: AwardSiteContent = {
    content_key: key, locale: 'en', section: 'chapters_manifesto', label: null,
    headline: null, subheadline: null, body: null, media_url: null, media_path: null,
    display_order: 6000 + entries.length, is_active: true, ...copy,
  };
  entries.push({ key, title, anchor, group: chapterManifestoGroup, kind: 'chapter', fields, row });
}

add('chapter_page_intro', 'Page opening', 'chapters', {
  label: 'Institute of Beautiful Success', headline: 'Chapters',
  subheadline: 'A shared spirit. A local soul.',
  body: 'Different places. Shared questions. People who want to make something possible for one another.',
}, { label: 'Eyebrow', headline: 'Page title', subheadline: 'Opening statement', body: 'Introduction' });

add('chapter_manifesto_intro', 'Manifesto · introduction', 'chapter-manifesto', {
  label: 'Our chapter manifesto', headline: 'Beautiful Success\nstarts with us.',
  body: 'What we celebrate should be visible in how we come together. Across our chapters, five principles guide the way we welcome people, exchange ideas and make things possible for one another.',
}, { label: 'Section label', headline: 'Manifesto heading', body: 'Introduction' });

const principles = [
  ['offer', 'Offer', 'Give someone a starting point.',
    'An introduction. An honest answer. Time, experience or access. Offer something another person can use, without turning every contribution into a debt.',
    '### Make asking ordinary.\n\nYou should be able to ask for help here, and feel comfortable accepting it.\n\n### Respect what people give.\n\nGenerosity is voluntary. Someone’s time and work have value; being part of a community does not make them free.'],
  ['create', 'Create', 'Make room for what could happen.',
    'Bring an unfinished thought. Ask the question you have been holding back. Welcome people whose experience differs from yours. Leave room for an encounter you could not have planned.',
    '### Meet an idea with curiosity.\n\nBefore deciding why it will fail, consider what—or who—could help it develop.\n\n### Open the conversation.\n\nIntroduce newcomers properly. Make it easier for the next person to take part.'],
  ['echo', 'Echo', 'Give a worthwhile contribution somewhere to go.',
    'When someone does something worth learning from, help others discover it. Give credit clearly. Make space for people whose work deserves more attention.',
    '### Put someone else in the spotlight.\n\nUse your visibility to make their contribution visible.\n\n### Set an example worth repeating.\n\nWelcome generously, disagree respectfully and offer feedback someone can use. Our culture travels through what people experience here.'],
  ['momentum', 'Momentum', 'Help the next step happen.',
    'A conversation can open a possibility. An introduction, a shared resource or a decision to work together can help someone act on it.',
    '### Connect with a reason.\n\nThink about what two people could make possible for one another.\n\n### Build on what is already here.\n\nPut knowledge, spaces, tools and opportunities to use. Explore working together on terms that respect everyone’s contribution.'],
  ['legacy', 'Legacy', 'Leave others able to carry it further.',
    'Pass on what you have learned in a form someone else can use. Share the experience behind the answer. Give others opportunities to lead and shape the chapter.',
    '### Make your knowledge useful beyond you.\n\nWhat you discover should become a starting point for someone else.\n\n### Build a chapter others can carry forward.\n\nShare responsibility, welcome new initiative and help the culture continue beyond any one person.'],
] as const;

for (const [index, [id, label, headline, subheadline, body]] of principles.entries()) {
  add(`chapter_manifesto_${id}`, `${String(index + 1).padStart(2, '0')} · ${label}`, `chapter-manifesto-${id}`, {
    label, headline, subheadline, body,
  }, { label: 'Principle name', headline: 'Chapter commitment', subheadline: 'Short explanation', body: 'In practice (Markdown: ### for each commitment)' });
}

add('chapter_manifesto_labels', 'Manifesto · links and labels', 'chapter-manifesto', {
  label: 'In practice', headline: 'Explore the principle', subheadline: 'Meet the chapters',
  body: 'Five principles. One shared culture.',
}, { label: 'Expand practice notes', headline: 'Principle reference link', subheadline: 'Jump to the chapters', body: 'Illustration caption' });

add('chapter_manifesto_reflection', 'Manifesto · closing question', 'chapter-reflection', {
  label: 'A question we take with us',
  headline: 'What became possible for someone because we came together?',
}, { label: 'Question label', headline: 'Reflection question', body: 'Optional supporting text' });

add('chapter_directory_intro', 'Chapter directory · introduction', 'chapter-directory', {
  label: 'Around the world', headline: 'Find your chapter.',
  body: 'A shared culture, shaped by the people and possibilities of each place.',
}, { label: 'Section label', headline: 'Directory heading', body: 'Directory introduction' });

export const chapterManifestoEntries = entries;
export const chapterManifestoDefaults = new Map(entries.map(entry => [entry.key, entry.row]));
