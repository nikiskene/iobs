import {readFile,writeFile} from 'node:fs/promises';
import ts from 'typescript';
import vm from 'node:vm';
const exports={};
vm.runInNewContext(ts.transpileModule(await readFile('src/content/lightSiteContent.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{exports});
await writeFile('apps/ios/IOBS/Resources/LightDefaults.json',JSON.stringify(exports.lightSiteDefaults('en'),null,2)+'\n');
console.log('Synchronized website CMS defaults for the native app.');
