import assert from 'node:assert/strict';
import {HINGE, MAX_ANGLE, laptopGeometry} from './geometry.js';

const {base, lid} = laptopGeometry();
for (const mesh of [base, lid]) {
  assert.equal(mesh.length % 30, 0);
  assert.ok(mesh.every(Number.isFinite));
}
const xs = [], zs = [];
for (let i = 0; i < lid.length; i += 10) {
  xs.push(HINGE[0] + lid[i]);
  zs.push(HINGE[2] + lid[i+2]);
}
for (const [actual, expected] of [[Math.min(...xs), -2.2], [Math.max(...xs), 2.2],
                                  [Math.min(...zs), -1.36], [Math.max(...zs), 1.36]])
  assert.ok(Math.abs(actual - expected) < 1e-8, 'Closed lid footprint');

assert.equal(MAX_ANGLE, 110);
for (let degrees = 0; degrees <= MAX_ANGLE; degrees += .5) {
  const angle = degrees*Math.PI/180;
  for (let i = 0; i < lid.length; i += 10) {
    const y = HINGE[1] + lid[i+1]*Math.cos(angle) + lid[i+2]*Math.sin(angle);
    assert.ok(y > .223, 'Lid clears the highest keycap');
  }
}
console.log('PASS: finite triangle geometry, closed footprint and lid clearance at 0–110°.');
