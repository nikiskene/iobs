import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
import vm from 'node:vm';
const exports={};
vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/lib/cmsPublication.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports,Date,Map});
const fallback={content_key:'light_stories',locale:'en',is_active:true,headline:'Built-in public headline',display_order:430};
const unpublished={...fallback,is_active:false,headline:'Private draft headline'};
const marker=exports.publicationMarker(unpublished,'en');
assert.equal(marker.is_active,true);
assert.equal(marker.body,'hidden');
assert.equal(marker.headline,null);
assert(!JSON.stringify(marker).includes('Private draft'));
// Anonymous RLS omits the private row. The visible marker must still suppress
// the built-in fallback, rather than accidentally republishing the section.
assert.equal(exports.applyPublication([fallback],[marker],'en')[0].is_active,false);
assert.equal(exports.applyPublication([fallback],[marker],'ar')[0].is_active,false);
const arabicMarker=exports.publicationMarker({...fallback,is_active:true},'ar');
assert.equal(exports.applyPublication([fallback],[marker,arabicMarker],'ar')[0].is_active,true);
assert.equal(exports.applyPublication([fallback],[marker,arabicMarker],'en')[0].is_active,false);
assert.equal(exports.applyPublication([fallback],[],'en')[0].is_active,true);
assert.equal(fallback.is_active,true);
console.log('CMS publication: hidden drafts stay private, fallbacks remain hidden, locale overrides and source immutability passed.');
