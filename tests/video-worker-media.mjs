import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {inspectMovie} from '../services/video-review/worker.mjs';
const folder=await mkdtemp(join(tmpdir(),'iobs-media-test-'));
try {
 const result=await inspectMovie(resolve('apps/ios/IOBSTests/StudioFixture.mp4'),folder,{});
 assert.equal(result.duration,3);assert.equal(result.transcript,'');assert.equal(result.images.length,3);
 assert(result.images.every(image=>image.startsWith('data:image/jpeg;base64,')));
 console.log('Server media processing extracted one frame per second from the actual movie; silent clips do not invent a transcript.');
} finally {await rm(folder,{recursive:true,force:true});}
