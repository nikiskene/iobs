import ts from 'typescript';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
const entries = new Map();
async function scan(dir) {
 for (const entry of await readdir(dir,{withFileTypes:true})) {
  const path=join(dir,entry.name);
  if(entry.isDirectory()) {await scan(path);continue;}
  if(!/\.tsx?$/.test(path)) continue;
  const source=await readFile(path,'utf8');
  const tree=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true,path.endsWith('.tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS);
  function add(text) {
   text=text.trim();
   if(text && !entries.has(text)) entries.set(text,{key:`page_text_${createHash('sha256').update(text).digest('hex').slice(0,20)}`,source:text,context:path});
  }
  function collect(node) {
   if(ts.isStringLiteralLike(node)) add(node.text);
   else if(ts.isPropertyAssignment(node)) collect(node.initializer);
   else ts.forEachChild(node,collect);
  }
  function visit(node) {
   if(ts.isPropertyAssignment(node) && node.name.getText(tree)==='en' && node.parent.parent && ts.isVariableDeclaration(node.parent.parent) && node.parent.parent.name.getText(tree)==='COPY') collect(node.initializer);
   if(ts.isCallExpression(node) && ['tr','translate'].includes(node.expression.getText(tree)) && node.arguments[0] && ts.isStringLiteralLike(node.arguments[0])) {
    add(node.arguments[0].text);
   }
   ts.forEachChild(node,visit);
  }
  visit(tree);
 }
}
await scan('src/pages'); await scan('src/components');
await writeFile('src/content/pageCopyCatalog.json',JSON.stringify([...entries.values()].sort((a,b)=>a.context.localeCompare(b.context)||a.source.localeCompare(b.source)),null,2)+'\n');
console.log(`Indexed ${entries.size} editable page strings.`);
