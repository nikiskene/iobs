import { createServer } from 'vite';
import { writeFile } from 'node:fs/promises';

const server = await createServer({ cacheDir: '/tmp/iobs-chapter-cms-export', optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true }, appType: 'custom' });
try {
  const { chapterManifestoEntries } = await server.ssrLoadModule('/src/content/chapterManifesto.ts');
  const rows = chapterManifestoEntries.map(entry => entry.row);
  const json = JSON.stringify(rows, null, 2);
  if (json.includes('$chapter_manifesto$')) throw new Error('SQL delimiter appears in copy');
  const sql = `-- Shared chapter manifesto. Only new CMS records are seeded; existing author edits are preserved.
begin;
insert into public.award_site_content(content_key,locale,section,label,headline,subheadline,body,media_url,media_path,display_order,is_active)
select content_key,locale,section,label,headline,subheadline,body,media_url,media_path,display_order,is_active
from jsonb_to_recordset($chapter_manifesto$${json}$chapter_manifesto$::jsonb) as content(
  content_key text,locale text,section text,label text,headline text,subheadline text,body text,media_url text,media_path text,display_order integer,is_active boolean)
on conflict(content_key,locale) do nothing;
commit;
`;
  await writeFile('supabase/migrations/20261230121500_chapter_manifesto.sql', sql);
  console.log(`Exported ${rows.length} chapter CMS records. No database changes applied.`);
} finally { await server.close(); }
