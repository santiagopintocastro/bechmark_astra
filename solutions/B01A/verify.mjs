import assert from 'node:assert/strict'
import {deck, depth, width, hinge, keyboard, rotate, limit, step} from './model.js'
import {geometry} from './geometry.js'

const near = (a,b) => assert.ok(Math.abs(a-b) < 1e-6, `${a} != ${b}`)
const mesh = geometry(keyboard())
assert.ok(mesh.every(Number.isFinite))
const lid = []
let keyTop = 0
for (let i=0; i<mesh.length; i+=11) {
  const [x,y,z] = mesh.subarray(i,i+3)
  if (mesh[i+10]) lid.push([x,y,z])
  else if (mesh[i+9] === 1) keyTop = Math.max(keyTop,y)
}
assert.ok(keyTop > deck)
for (const [axis,size] of [[0,width],[2,depth]]) {
  const coords = lid.map(v => v[axis])
  near(Math.min(...coords),-size/2)
  near(Math.max(...coords),size/2)
}

const [top,back] = rotate(hinge,depth/2,limit)
near(Math.atan2(top-hinge,back+depth/2)*180/Math.PI,110)
for (let i=0; i<=220; i++) {
  const angle = limit*i/220
  const [hy,hz] = rotate(hinge,-depth/2,angle)
  near(hy,hinge)
  near(hz,-depth/2)
  for (const [,y,z] of lid) {
    const [height,front] = rotate(y,z,angle)
    assert.ok(height > deck)
    if (front >= -1.8) assert.ok(height > keyTop)
  }
}

const [x,v] = step(0,0,1,.15)
assert.ok(x>0 && x<1 && v>0)
const [same,speed] = step(x,v,0,0)
near(same,x)
near(speed,v)
const [closing,negative] = step(x,v,0,.2)
assert.ok(closing>0 && closing<x && negative<0)
near(step(closing,negative,0,2)[0],0)
near(step(closing,negative,1,2)[0],1)
console.log('OK: cierre, eje, giro de 110°, holgura e inversión')
