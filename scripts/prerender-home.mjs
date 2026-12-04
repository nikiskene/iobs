import { readFile, writeFile } from 'node:fs/promises';
import { createServer, loadEnv } from 'vite';

// Read only the same public content the browser already receives. Never use a
// service key or persist account/session data in the generated homepage.
const env = { ...loadEnv('production', process.cwd(), ''), ...process.env };
const key = env.VITE_SUPABASE_ANON_KEY || env.VITE_SUPABASE_PUBLISHABLE_KEY;
const endpoint = new URL('/rest/v1/award_site_content', env.VITE_SUPABASE_URL);
endpoint.searchParams.set('select', 'id,content_key,locale,section,label,headline,subheadline,body,media_url,media_path,display_order,is_active');
endpoint.searchParams.set('order', 'display_order');
endpoint.searchParams.set('locale', 'eq.en');
const response = await fetch(endpoint, { headers: { apikey: key, Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(20000) });
if (!response.ok) throw new Error(`Homepage public CMS snapshot failed (${response.status}); refusing to publish stale copy.`);
const rows = (await response.json()).filter(row => /^(light_|hero_)/.test(row.content_key) || ['site_claim','partners_intro','your_os_intro'].includes(row.content_key) || ['publication','translations','page_text'].includes(row.section));
const manifest = JSON.parse(await readFile('dist/.vite/manifest.json', 'utf8'));
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
try {
  const { renderHome } = await server.ssrLoadModule('/src/entry-server.tsx');
  let markup = renderHome(rows);
  for (const [source, asset] of Object.entries(manifest)) {
    if (!source.startsWith('src/assets/')) continue;
    markup = markup.replaceAll(`/${source}`, `/${asset.file}`);
  }
  if (markup.includes('/src/assets/')) throw new Error('Unresolved homepage asset in prerender output');
  // JSON must stay inert even if an editor enters HTML/script-shaped text.
  const snapshot = JSON.stringify(rows).replaceAll('<', '\\u003c').replaceAll('\u2028', '\\u2028').replaceAll('\u2029', '\\u2029');
  let html = await readFile('dist/index.html', 'utf8');
  const placeholder = '<div id="root"><div id="iobs-boot" role="status">Institute of Beautiful Success</div></div>';
  if (!html.includes(placeholder)) throw new Error('Homepage prerender placeholder missing');
  html = html.replace(placeholder, `<div id="root" data-prerendered="home">${markup}</div><script id="iobs-public-content" type="application/json">${snapshot}</script><script>if(location.pathname!=="/"){document.getElementById("root").innerHTML='<div id="iobs-boot" role="status">Institute of Beautiful Success</div>';delete document.getElementById("root").dataset.prerendered;document.getElementById("iobs-public-content").remove();}</script>`);
  await writeFile('dist/index.html', html);
  console.log(`Prerendered public homepage from ${rows.length} CMS records; live CMS refresh remains enabled.`);
} finally { await server.close(); }
