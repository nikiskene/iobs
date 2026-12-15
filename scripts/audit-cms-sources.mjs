import ts from 'typescript';
import {readFile,writeFile,access} from 'node:fs/promises';
import {resolve,dirname,relative} from 'node:path';
const root=process.cwd(),visited=new Set();
async function resolveModule(from,spec){if(!spec.startsWith('.'))return null;const stem=resolve(dirname(from),spec);for(const candidate of [stem,stem+'.ts',stem+'.tsx',stem+'/index.ts',stem+'/index.tsx']){try{await access(candidate);if(/\.tsx?$/.test(candidate))return candidate;}catch{/* Try the next source extension. */}}return null;}
async function visit(file){if(visited.has(file))return;visited.add(file);const source=await readFile(file,'utf8');const ast=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true);const specs=[];
 function scan(node){if((ts.isImportDeclaration(node)||ts.isExportDeclaration(node))&&node.moduleSpecifier&&ts.isStringLiteral(node.moduleSpecifier))specs.push(node.moduleSpecifier.text);if(ts.isCallExpression(node)&&node.expression.kind===ts.SyntaxKind.ImportKeyword&&ts.isStringLiteral(node.arguments[0]))specs.push(node.arguments[0].text);ts.forEachChild(node,scan);}scan(ast);
 for(const spec of specs){const target=await resolveModule(file,spec);if(target)await visit(target);}
}
await visit(resolve(root,'src/main.tsx'));
const catalog=JSON.parse(await readFile('src/content/pageCopyCatalog.json','utf8'));
const activePaths=new Set([...visited].map(path=>relative(root,path)));
const archived=catalog.filter(entry=>!activePaths.has(entry.context));
await writeFile('src/content/cmsSourceAudit.json',JSON.stringify({activePageTextEntries:catalog.length-archived.length,archivedPageTextKeys:archived.map(entry=>entry.key),archivedSourceFiles:[...new Set(archived.map(entry=>entry.context))]},null,2)+'\n');
console.log(`CMS source audit: ${catalog.length-archived.length} reachable page-text entries; ${archived.length} entries from ${new Set(archived.map(entry=>entry.context)).size} retired source files moved to the archive view. No database rows deleted.`);
