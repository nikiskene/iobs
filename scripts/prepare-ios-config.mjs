import {readFile,writeFile} from 'node:fs/promises';
const env=Object.fromEntries((await readFile('.env.local','utf8')).split(/\r?\n/).map(line=>line.match(/^([^#=]+)=(.*)$/)).filter(Boolean).map(match=>[match[1],match[2].replace(/^['"]|['"]$/g,'')]));
const url=new URL(env.VITE_SUPABASE_URL);
const key=env.VITE_SUPABASE_PUBLISHABLE_KEY||env.VITE_SUPABASE_ANON_KEY;
if(!key)throw new Error('Missing client publishable key');
if(key.startsWith('sb_secret_'))throw new Error('A service key must never be embedded in the app');
if(key.split('.').length===3){const claims=JSON.parse(Buffer.from(key.split('.')[1],'base64url').toString());if(claims.role!=='anon')throw new Error('Only an anon key is allowed in the app');}
const webHost=process.env.IOBS_PREVIEW_HOST||'www.iobs.cc';
if(!/^[a-zA-Z0-9.-]+$/.test(webHost))throw new Error('Invalid website host');
await writeFile('apps/ios/Config.local.xcconfig',`SUPABASE_HOST = ${url.host}\nSUPABASE_PUBLISHABLE_KEY = ${key}\nIOBS_WEB_HOST = ${webHost}\n`,{mode:0o600});
console.log('Prepared ignored iOS client configuration. No credentials printed.');
