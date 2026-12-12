import {width as W, depth as D, deck, hinge, thickness} from './model.js'

// Vertex layout: position, normal, RGB, texture selector, moving part.
export function geometry(keys) {
  const data = []
  let moving = 0
  function vertex(p,n,color,map=0) {
    data.push(...p,...n,...color,map,moving)
  }

  // Rounded rectangles with a small chamfer along each rim.
  function slab(x,z,w,d,bottom,top,r,b,color,upper=0,lower=0) {
    const ring = []
    for (let corner=0;corner<4;corner++) {
      const cx = x + (corner===0 || corner===3 ? 1 : -1)*(w/2-r)
      const cz = z + (corner<2 ? 1 : -1)*(d/2-r)
      for (let j=0;j<=6;j++) {
        const a = (corner+j/6)*Math.PI/2
        const nx = Math.cos(a), nz = Math.sin(a)
        const point = (y,offset) => [cx+(r-offset)*nx,y,cz+(r-offset)*nz]
        ring.push({
          p:[point(bottom,b),point(bottom+b,0),point(top-b,0),point(top,b)],
          n:[0,-1,1].map(y => [nx,y,nz])
        })
      }
    }
    ring.forEach((a,i) => {
      const c = ring[(i+1)%ring.length]
      for (const [k,y,sign,map] of [[0,bottom,-1,lower],[3,top,1,upper]]) {
        for (const p of [[x,y,z],a.p[k],c.p[k]]) vertex(p,[0,sign,0],color,map)
      }
      for (let k=0;k<3;k++) {
        const t = [1,0,2][k]
        for (const [v,j] of [[a,k],[c,k],[a,k+1],[a,k+1],[c,k],[c,k+1]])
          vertex(v.p[j],v.n[t],color)
      }
    })
  }
  const metal = [.74,.78,.82], black = [.066,.077,.095]
  const ground = [[-60,0,-60],[60,0,-60],[60,0,60],[-60,0,60]]
  for (const i of [0,1,2,2,3,0]) vertex(ground[i],[0,1,0],metal,4)

  slab(0,0,W,D,.024,deck,.19,.037,metal,1)
  for (const {x,z,w,d} of keys)
    slab(x,z,w,d,deck-.003,deck+.034,.046,.009,[.14,.15,.17],1)

  // Two barrels share the lid's actual axis. Supports reach the rear of the deck.
  for (const x of [-2.27,2.27]) {
    slab(x,-D/2+.065,.72,.15,.238,hinge,.025,.009,black)
    for (let i=0;i<32;i++) {
      const normal = j => [0, Math.sin(j*Math.PI/16), Math.cos(j*Math.PI/16)]
      const end = (s,n) => [x+s*.345, hinge+.05*n[1], -D/2+.05*n[2]]
      const a=normal(i), b=normal(i+1)
      for (const [s,n] of [[1,a],[-1,a],[1,b],[1,b],[-1,a],[-1,b]])
        vertex(end(s,n),n,[.22,.24,.27])
      for (const s of [-1,1]) {
        for (const p of [end(s,[0,0,0]),end(s,a),end(s,b)]) vertex(p,[s,0,0],black)
      }
    }
  }

  moving = 1
  slab(0,0,W,D,hinge+.024,hinge+thickness,.19,.024,metal,2)
  slab(0,0,W-.064,D-.064,hinge+.004,hinge+.025,.164,.007,black)
  slab(0,.044,W-.324,D-.398,hinge,hinge+.005,.09,.001,black,0,3)
  slab(0,D/2-.095,.055,.055,hinge,hinge+.006,.027,.001,[.19,.25,.31])
  return new Float32Array(data)
}
