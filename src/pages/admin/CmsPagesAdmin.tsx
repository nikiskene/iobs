import { Link } from 'react-router-dom';
import { FileText, Settings, Users, Globe2, Award, Briefcase, Mail } from 'lucide-react';
const pages = [
 ['Homepage','/','/admin/content/homepage','Current text, full readings, section order, photography and live previews'],
 ['Homepage · The Institute','/#institute','/admin/content/homepage?entry=light_home_territory','Section heading, territory text, right-column introduction and TEAM / PRINCIPLES / VOICES / AWARD links'],
 ['Homepage navigation and footer','/','/admin/content/homepage?entry=light_footer','Live homepage labels, links and footer statement'],
 ['The Institute','/about','/admin/content/site-copy?search=AboutPage','Current Institute page text'],
 ['Homepage principles','/#principles','/admin/content/homepage?entry=light_question_offer','Offer, Create, Echo, Momentum and Legacy: homepage questions and explanations'],
 ['Principles reference page','/principles','/admin/content/homepage?entry=light_question_offer','Shares its principles and full readings with the homepage'],
 ['Acknowledgements','/acknowledgement','/admin/content/acknowledgements','Submissions, approval, visibility and nomination mode'],
 ['Chapters','/chapters','/admin/members/chapters','Locations, imagery, descriptions and chapter heads'],
 ['Chapters · manifesto','/chapters#chapter-manifesto','/admin/content/chapters','Page introduction, five illustrated principles, practice notes and closing question'],
 ['People','/team','/admin/members/team','Members, public profiles, accounts and access'],
 ['Insights and cases','/thesis','/admin/content/theses','Stories, media and categories'],
 ['Events','/events','/admin/experiences/events','Event content, programs and registrations'],
 ['Expeditions','/expeditions','/admin/experiences/expeditions','Expedition content, programs and media'],
 ['Partners','/partners','/admin/content/partners','Partner logos and categories'],
 ['Award and other page text','/award','/admin/content/site-copy?section=page_text','Public page copy and translations'],
] as const;
const operations = [
 ['Work','/work',Briefcase,'Tasks, facts, documents and activity'],
 ['Waivers','/work/waivers',FileText,'Signed releases and private signatures'],
 ['Users and access','/admin/members/team',Users,'Member identities and permissions'],
 ['Acknowledgements and nominations','/admin/content/acknowledgements',Award,'Review and publish submissions'],
 ['Chapters','/admin/members/chapters',Globe2,'Chapters and assignments'],
 ['Inbox','/admin/messaging/contact',Mail,'Public inquiries and contact messages'],
 ['IOBS email','/dashboard/settings/email',Mail,'Mailbox setup and account settings'],
 ['Design settings','/admin/settings/design',Settings,'Brand media and contact configuration'],
] as const;
export default function CmsPagesAdmin() {
 return <div><p className="light-eyebrow">Website management</p><h1 className="text-3xl font-semibold">One place for the whole Institute.</h1><p className="mt-3 max-w-2xl text-zinc-400">Manage the public website and the working platform. Content changes use the existing CMS and permissions.</p>
 <section className="mt-9"><h2 className="text-xl font-semibold">Pages and content</h2><div className="mt-5 grid gap-4 md:grid-cols-2">{pages.map(([name,url,editor,description])=><article key={name} className="rounded-xl border border-white/10 bg-white/5 p-6"><h3 className="text-lg font-semibold">{name}</h3><p className="my-3 text-sm text-zinc-400">{description}</p><div className="flex gap-6"><Link className="light-link" to={editor}>Edit content</Link><Link className="light-link" to={url}>View page</Link></div></article>)}</div></section>
 <section className="mt-12"><h2 className="text-xl font-semibold">People and operations</h2><div className="mt-5 grid gap-4 md:grid-cols-2">{operations.map(([name,url,Icon,description])=><Link className="rounded-xl border border-white/10 p-6" to={url} key={name}><Icon size={22}/><h3 className="mt-3 text-lg font-semibold">{name}</h3><p className="mt-2 text-sm text-zinc-400">{description}</p></Link>)}</div></section>
 <p className="mt-10 text-sm text-zinc-400">Waiver terms are versioned with the signing service. Changing the release requires a new version, preserving what each participant accepted.</p></div>;
}
