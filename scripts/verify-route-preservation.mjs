import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
let count=0;
for(const name of ['PublicRoutes','AdminRoutes','DashboardRoutes','TeamRoutes','BeauRoutes']) {
 const path=`src/routes/${name}.tsx`;
 const before=execFileSync('git',['show',`97c53bb:${path}`],{encoding:'utf8'});
 const after=readFileSync(path,'utf8');
 const paths=source=>[...source.matchAll(/<Route\s+path=["']([^"']+)["']/g)].map(match=>match[1]);
 for(const path of paths(before)){assert(paths(after).includes(path),`${name}: missing retained route ${path}`);count++;}
}
console.log(`Preserved ${count} existing route declarations across public, admin, dashboard, Work and BEAU.`);
