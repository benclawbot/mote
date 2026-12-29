import test from 'node:test';
import assert from 'node:assert/strict';
import { INTEGRATED, integratedSelected, outputSize, profileRoom } from '../src/integrated-profile.ts';
import { Pace } from '../src/pace.ts';
import { Governor } from '../src/gpu/governor.ts';
import { Kept } from '../src/store.ts';
import { Settings } from '../src/quality.ts';

test('explicit profile wins; constrained adapter selects lower budget; unknown adapter is not guessed', () => {
 assert.equal(integratedSelected('integrated', 4), true);
 assert.equal(integratedSelected('desktop', .125), false);
 assert.equal(integratedSelected(null, .5), true);
 assert.equal(integratedSelected(null, 4), false);
 assert.equal(integratedSelected(null, undefined), false);
});
test('room is bounded by adapter limit and active profile, insufficient limits fail closed', () => {
 assert.equal(profileRoom(2, 4, true), 1);
 assert.equal(profileRoom(.5, .3, true), .3);
 assert.equal(profileRoom(.5, .05, true), 0);
 assert.equal(profileRoom(NaN, 2, true), .5);
 assert.equal(profileRoom(2, 4, false), 2);
});
test('output cap preserves aspect and never increases native dimensions', () => {
 assert.deepEqual(outputSize(3840, 2160, true), [1920,1080]);
 assert.deepEqual(outputSize(2560,1080,true), [1920,810]);
 assert.deepEqual(outputSize(1280,720,true), [1280,720]);
 assert.deepEqual(outputSize(3840,2160,false), [3840,2160]);
});
test('integrated adaptive resolution starts at 2/3 and never rises above 77 percent', () => {
 const pace = new Pace(INTEGRATED.startStep, INTEGRATED.highestStep);
 assert.equal(pace.share, 2/3);
 for (let i=0;i<1800;i++) pace.hear(4);
 assert.equal(pace.share,.77);
 for(let i=0;i<1800;i++) pace.hear(30);
 assert.equal(pace.share,.5);
 assert.equal(new Pace().share,1);
});
test('bounded governor preserves incremental building without bursting above configured cap', () => {
 const g = new Governor(INTEGRATED.families);
 g.seenMs = INTEGRATED.makingMs;g.perFamily=.02;
 for(let i=0;i<500;i++){g.hear(i<250?40:8,INTEGRATED.families,true,1);assert.ok(g.families<=96 && g.families>=32)}
});
test('profile defaults and saved quality do not overwrite each other', () => {
 let value:string|null=null;
 const kept=new Kept({getItem:()=>value,setItem:(_key,text)=>{value=text}});
 const desktop=new Settings(kept);desktop.set('ultra');
 const integrated=new Settings(kept);integrated.useIntegratedDefaults(INTEGRATED.quality);
 assert.equal(integrated.now.ground,.65);integrated.set({ground:.75});
 assert.equal(new Settings(kept).now.ground,1.25);
 const repeat=new Settings(kept);repeat.useIntegratedDefaults(INTEGRATED.quality);
 assert.equal(repeat.now.ground,.75);repeat.reset();
 assert.equal(repeat.now.ground,.65);assert.equal(new Settings(kept).now.ground,1.25);
});
