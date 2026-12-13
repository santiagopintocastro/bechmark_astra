import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {Motion} from './motion.mjs'
import {rotate,project,renderer,H} from './model.mjs'

const png=readFileSync(new URL('./laptop.png',import.meta.url))
assert.equal(createHash('sha256').update(png).digest('hex'),
  'd3ab5b877e8dcdf7baaa383e4cc2d37fdc26e2a6a383d258f42f5f6e3886c1e0')
const close=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<tol, a+' ≠ '+b)
const m=new Motion()
assert.equal(m.sample(0).angle,0)
for(const end of [110,0]){
  const start=end?0:2000
  m.toggle(start)
  let last=m.sample(start).angle
  for(let t=0;t<=1900;t++){
    const {angle}=m.sample(start+t)
    assert.ok(angle>=0 && angle<=110)
    assert.ok(end ? angle>=last : angle<=last)
    last=angle
  }
  assert.equal(last,end)
}
for(const t of [4000,4330,4360,4671,4742,5000,5750,6100]){
  const prev=m.sample(t-.001).angle
  const at=m.sample(t).angle
  m.toggle(t)
  close(m.sample(t).angle,at)
  close((at-prev)/.001,(m.sample(t+.001).angle-at)/.001,1e-5)
}
assert.equal(m.sample(9000).angle,0)

// The projection of a convex solid with positive depth lies inside
// the convex hull of its projected corners, including the bevels.
for(let a=0;a<=110;a+=.25){
  rotate([119,0,0],a).forEach((value,i)=>close(value,[119,.55,0][i]))
  for(const x of [-160,160])for(const y of [0,4.82])for(const z of [0,207]){
    const p=rotate([x,y,z],a)
    close(Math.hypot(p[1]-.55,p[2]),Math.hypot(y,z))
    const [X,Y,q]=project(p)
    assert.ok(q>0 && X>-240 && X<1710 && Y>-302 && Y<858,'Encuadre a '+a)
  }
  const tip=rotate([0,0,207],a)
  close(Math.atan2(tip[1]-.55,tip[2])*180/Math.PI,a)
}

// A synthetic marker at the logo in source space must follow the lid.
// Invert H at a cyan point, then project its physical position independently.
const sx=803,sy=475
const a=H[0]-sx*H[6], b=H[1]-sx*H[7], c=sx-H[2]
const d=H[3]-sy*H[6], e=H[4]-sy*H[7], f=sy-H[5]
const u=(c*e-b*f)/(a*e-b*d),v=(a*f-c*d)/(a*e-b*d)
const source=new Uint8ClampedArray(1672*941*4)
for(let x=sx-10;x<=sx+10;x++)for(let y=sy-10;y<=sy+10;y++)source[4*(1672*y+x)]=255
const draw=renderer(975,580,source)
const closed=draw(0).slice()
for(const angle of [0,21,45,75,90,110]){
  const frame=draw(angle)
  const [X,Y]=project(rotate([320*(u-.5),4.82,207*v],angle))
  const center=Math.round((X+240)/2)+975*Math.round((Y+302)/2)
  assert.equal(frame[center],0xff0000ff,'Textura a '+angle)
  const [px,py]=project([160.08,-4,42])
  const port=Math.round((px+240)/2)+975*Math.round((py+302)/2)
  assert.equal(frame[port],closed[port])
  assert.ok((frame[port]&255)<75)
}
assert.deepEqual(draw(0),closed)
console.log('OK · PNG, movimiento, inversión, eje, encuadre, textura, puerto y cierre')
