import {readFile, writeFile} from 'node:fs/promises';
const source = await readFile('supabase/functions/_shared/waiver.ts', 'utf8');
const version = source.match(/WAIVER_VERSION = "([^"]+)"/)[1];
const paragraphs = JSON.parse(source.match(/WAIVER_PARAGRAPHS = (\[[\s\S]*?\]);/)[1]);
await writeFile('apps/ios/IOBS/Resources/MediaRelease.json', JSON.stringify({version,legal_text:paragraphs.join('\n\n')},null,2)+'\n');
