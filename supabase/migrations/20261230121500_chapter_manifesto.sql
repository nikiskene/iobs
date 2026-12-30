-- Shared chapter manifesto. Only new CMS records are seeded; existing author edits are preserved.
begin;
insert into public.award_site_content(content_key,locale,section,label,headline,subheadline,body,media_url,media_path,display_order,is_active)
select content_key,locale,section,label,headline,subheadline,body,media_url,media_path,display_order,is_active
from jsonb_to_recordset($chapter_manifesto$[
  {
    "content_key": "chapter_page_intro",
    "locale": "en",
    "section": "chapters_manifesto",
    "label": "Institute of Beautiful Success",
    "headline": "Chapters",
    "subheadline": "A shared spirit. A local soul.",
    "body": "Different places. Shared questions. People who want to make something possible for one another.",
    "media_url": null,
    "media_path": null,
    "display_order": 6000,
    "is_active": true
  },
  {
    "content_key": "chapter_manifesto_intro",
    "locale": "en",
    "section": "chapters_manifesto",
    "label": "Our chapter manifesto",
    "headline": "Beautiful Success\nstarts with us.",
    "subheadline": null,
    "body": "What we celebrate should be visible in how we come together. Across our chapters, five principles guide the way we welcome people, exchange ideas and make things possible for one another.",
    "media_url": null,
    "media_path": null,
    "display_order": 6001,
    "is_active": true
  },
  {
    "content_key": "chapter_manifesto_offer",
    "locale": "en",
    "section": "chapters_manifesto",
    "label": "Offer",
    "headline": "Give someone a starting point.",
    "subheadline": "An introduction. An honest answer. Time, experience or access. Offer something another person can use, without turning every contribution into a debt.",
    "body": "### Make asking ordinary.\n\nYou should be able to ask for help here, and feel comfortable accepting it.\n\n### Respect what people give.\n\nGenerosity is voluntary. Someone’s time and work have value; being part of a community does not make them free.",
    "media_url": null,
    "media_path": null,
    "display_order": 6002,
    "is_active": true
  },
  {
    "content_key": "chapter_manifesto_create",
    "locale": "en",
    "section": "chapters_manifesto",
    "label": "Create",
    "headline": "Make room for what could happen.",
    "subheadline": "Bring an unfinished thought. Ask the question you have been holding back. Welcome people whose experience differs from yours. Leave room for an encounter you could not have planned.",
    "body": "### Meet an idea with curiosity.\n\nBefore deciding why it will fail, consider what—or who—could help it develop.\n\n### Open the conversation.\n\nIntroduce newcomers properly. Make it easier for the next person to take part.",
    "media_url": null,
    "media_path": null,
    "display_order": 6003,
    "is_active": true
  },
  {
    "content_key": "chapter_manifesto_echo",
    "locale": "en",
    "section": "chapters_manifesto",
    "label": "Echo",
    "headline": "Give a worthwhile contribution somewhere to go.",
    "subheadline": "When someone does something worth learning from, help others discover it. Give credit clearly. Make space for people whose work deserves more attention.",
    "body": "### Put someone else in the spotlight.\n\nUse your visibility to make their contribution visible.\n\n### Set an example worth repeating.\n\nWelcome generously, disagree respectfully and offer feedback someone can use. Our culture travels through what people experience here.",
    "media_url": null,
    "media_path": null,
    "display_order": 6004,
    "is_active": true
  },
  {
    "content_key": "chapter_manifesto_momentum",
    "locale": "en",
    "section": "chapters_manifesto",
    "label": "Momentum",
    "headline": "Help the next step happen.",
    "subheadline": "A conversation can open a possibility. An introduction, a shared resource or a decision to work together can help someone act on it.",
    "body": "### Connect with a reason.\n\nThink about what two people could make possible for one another.\n\n### Build on what is already here.\n\nPut knowledge, spaces, tools and opportunities to use. Explore working together on terms that respect everyone’s contribution.",
    "media_url": null,
    "media_path": null,
    "display_order": 6005,
    "is_active": true
  },
  {
    "content_key": "chapter_manifesto_legacy",
    "locale": "en",
    "section": "chapters_manifesto",
    "label": "Legacy",
    "headline": "Leave others able to carry it further.",
    "subheadline": "Pass on what you have learned in a form someone else can use. Share the experience behind the answer. Give others opportunities to lead and shape the chapter.",
    "body": "### Make your knowledge useful beyond you.\n\nWhat you discover should become a starting point for someone else.\n\n### Build a chapter others can carry forward.\n\nShare responsibility, welcome new initiative and help the culture continue beyond any one person.",
    "media_url": null,
    "media_path": null,
    "display_order": 6006,
    "is_active": true
  },
  {
    "content_key": "chapter_manifesto_labels",
    "locale": "en",
    "section": "chapters_manifesto",
    "label": "In practice",
    "headline": "Explore the principle",
    "subheadline": "Meet the chapters",
    "body": "Five principles. One shared culture.",
    "media_url": null,
    "media_path": null,
    "display_order": 6007,
    "is_active": true
  },
  {
    "content_key": "chapter_manifesto_reflection",
    "locale": "en",
    "section": "chapters_manifesto",
    "label": "A question we take with us",
    "headline": "What became possible for someone because we came together?",
    "subheadline": null,
    "body": null,
    "media_url": null,
    "media_path": null,
    "display_order": 6008,
    "is_active": true
  },
  {
    "content_key": "chapter_directory_intro",
    "locale": "en",
    "section": "chapters_manifesto",
    "label": "Around the world",
    "headline": "Find your chapter.",
    "subheadline": null,
    "body": "A shared culture, shaped by the people and possibilities of each place.",
    "media_url": null,
    "media_path": null,
    "display_order": 6009,
    "is_active": true
  }
]$chapter_manifesto$::jsonb) as content(
  content_key text,locale text,section text,label text,headline text,subheadline text,body text,media_url text,media_path text,display_order integer,is_active boolean)
on conflict(content_key,locale) do nothing;
commit;
