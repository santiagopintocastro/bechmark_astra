import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {duration,pose} from './rig.js';

const png=await readFile(new URL('./character.png',import.meta.url));
assert.equal(createHash('sha256').update(png).digest('hex'),'1c5a3acccbbb4ed6e6299ec28e2e3778edeaf9ab3cafd37289ab1510d9cee2c9');
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const anchors={nearLeg:[685,1015],farLeg:[924,994],body:[775,225],nearArm:[632,648],farArm:[923,642]};
for(let frame=0;frame<=200;frame++){
  const t=duration*frame/200,p=pose(t);
  for(const [part,point] of Object.entries(anchors)){
    const pos=p[part](...point);
    assert(pos.every(Number.isFinite));
    if(frame===0 || frame===200)assert(distance(pos,point)<1e-6);
    if(part.endsWith('Leg') && (t<.53 || t>1.15))assert(distance(pos,point)<1e-6);
  }
  assert(Math.abs(distance(p.body(748,210),p.body(833,201))-Math.hypot(85,9))<1e-6);
}
const squat=pose(.405),flight=pose(.84);
assert(squat.body(785,602)[1]>662);
assert(squat.nearLeg(690,769)[0]<650 && squat.farLeg(846,766)[0]>876);
assert(flight.air<-206 && flight.nearLeg(...anchors.nearLeg)[1]<760);
assert(distance(flight.nearArm(...anchors.nearArm),flight.farArm(...anchors.farArm))>580);
console.log('OK · PNG original, contacto de pies, flexión bilateral, vuelo, brazos, rigidez facial y recuperación.');
