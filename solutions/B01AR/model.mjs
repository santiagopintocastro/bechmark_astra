// Millimetres. +x right, +y up, +z from hinge to palm rest.
const {sin, cos, PI, min, max, abs, round, ceil, exp} = Math
export const radians = a => a * PI / 180
export function rotate([x,y,z], a) {
  const c = cos(radians(a)), s = sin(radians(a))
  return [x, .55 + y*c + z*s, z*c - y*s]
}
// Fixed off-axis perspective. The last component is reciprocal camera depth.
export function project([x,y,z]) {
  const q = 1/(1-.00043*x+.00072*z-.00012*y)
  return [626+(3.97*x+2.2*z-.04*y)*q,731+(.154*x-.59*z-4.46*y)*q,q]
}

// Unit square to the four extrapolated corners of the exterior in laptop.png.
// The rounded rim is excluded by reflecting the outer texels inside the panel.
function homography([[a,b],[c,d],[e,f],[g,h]]) {
  const i=c-e, j=g-e, k=a-c+e-g, l=d-f, m=h-f, n=b-d+f-h
  const p=(k*m-j*n)/(i*m-j*l), q=(i*n-k*l)/(i*m-j*l)
  return [c-a+p*c,g-a+q*g,a,d-b+p*d,h-b+q*h,b,p,q]
}
export const H=homography([[26,691],[1296,741],[1621,305],[479,327]])

function outline(x,z,w,d,r,steps=12) {
  const pts=[]
  for(let k=0;k<4;k++){
    const cx=x+(k===0||k===3?1:-1)*(w/2-r), cz=z+(k<2?1:-1)*(d/2-r)
    for(let i=0;i<=steps;i++){
      const a=PI/2*(k+i/steps)
      pts.push([cx+r*cos(a),cz+r*sin(a)])
    }
  }
  return pts
}
const rgb=(r,g,b)=> (255<<24)|(b<<16)|(g<<8)|r
const metal=v=>rgb(v,v+2,v+round(v*.13))
const ink=rgb(9,10,15)
export function renderer(width,height,source,pixels=new Uint32Array(width*height)) {
  const scale=min(width/1950,height/1160), ox=width/2-735*scale, oy=height/2-278*scale
  const depth=new Float32Array(pixels.length)
  const left=new Float64Array(height*4), right=new Float64Array(height*4)
  let angle=null
  function vertex(p) {
    const [x,y,q]=project(angle===null?p:rotate(p,angle))
    return [ox+scale*x,oy+scale*y,q,(p[0]/320+.5)*q,p[2]/207*q]
  }
  // Rasterize convex faces. Perspective-correct interpolants across each span.
  function face(points,color) {
    let lo=height,hi=0
    for(let i=0;i<points.length;i++){
      let a=points[i], b=points[(i+1)%points.length]
      if(a[1]===b[1])continue
      const edge=a[1]<b[1]?left:right
      if(edge===right)[a,b]=[b,a]
      const start=max(0,ceil(a[1])),end=min(height,ceil(b[1]))
      lo=min(lo,start);hi=max(hi,end)
      const inv=1/(b[1]-a[1])
      for(let y=start;y<end;y++){
        const f=(y-a[1])*inv,t=y*4
        edge[t]=a[0]+(b[0]-a[0])*f
        edge[t+1]=a[2]+(b[2]-a[2])*f
        edge[t+2]=a[3]+(b[3]-a[3])*f
        edge[t+3]=a[4]+(b[4]-a[4])*f
      }
    }
    for(let y=lo;y<hi;y++){
      const t=y*4
      const a=left[t]<right[t]?left:right,b=a===left?right:left
      const x0=max(0,ceil(a[t])),x1=min(width,ceil(b[t]))
      if(x0>=x1)continue
      const inv=1/(b[t]-a[t]),delta=x0-a[t]
      const dq=(b[t+1]-a[t+1])*inv,du=(b[t+2]-a[t+2])*inv,dv=(b[t+3]-a[t+3])*inv
      let q=a[t+1]+delta*dq,u=a[t+2]+delta*du,v=a[t+3]+delta*dv
      let index=y*width+x0
      if(color!==null){
        for(let x=x0;x<x1;x++,index++,q+=dq){
          if(q>=depth[index]){pixels[index]=color;depth[index]=q}
        }
      } else {
        for(let x=x0;x<x1;x++,index++,q+=dq,u+=du,v+=dv){
          if(q<depth[index])continue
          const margin=.019*q
          const U = u<margin ? 2*margin-u : u>q-margin ? 2*(q-margin)-u : u
          const V = v<.022*q ? .044*q-v : v>.975*q ? 1.95*q-v : v
          const w=1/(H[6]*U+H[7]*V+q)
          const sx=(H[0]*U+H[1]*V+H[2]*q)*w
          const sy=(H[3]*U+H[4]*V+H[5]*q)*w
          const ix=sx|0,iy=sy|0,fx=sx-ix,fy=sy-iy,offset=4*(iy*1672+ix)
          let result=0xff000000
          for(let c=0;c<3;c++){
            const p=offset+c,r=p+6688
            result|=round((source[p]*(1-fx)+source[p+4]*fx)*(1-fy)
                         +(source[r]*(1-fx)+source[r+4]*fx)*fy)<<(8*c)
          }
          pixels[index]=result;depth[index]=q
        }
      }
    }
  }
  function plate(x,z,w,d,r,y,color,steps=8) {
    face(outline(x,z,w,d,r,steps).map(([X,Z])=>vertex([X,y,Z])),color)
  }
  // Each pair of rings defines a machined edge, with a bright chamfer.
  function shell(profile,top) {
    let previous
    for(const [y,inset,shade] of profile){
      const shape=outline(0,103.5,320-2*inset,207-2*inset,11-inset,24)
      const ring=shape.map(([x,z])=>vertex([x,y,z]))
      if(previous)for(let i=0;i<ring.length;i++){
        const j=(i+1)%ring.length, dx=shape[j][0]-shape[i][0],dz=shape[j][1]-shape[i][1]
        const nx=dz/Math.hypot(dx,dz)
        const light=1+.8*max(0,nx)+1.85*exp(-100*(nx-.56)**2)
        const lum=min(224,round(shade*light))
        face([previous[i],previous[j],ring[j],ring[i]],shade>150?metal(shade):metal(lum))
      }
      previous=ring
    }
    face(previous,top)
  }
  function port(z,w,h,r) {
    for(const [dx,dr,c] of [[.02,.37,metal(155)],[.05,.14,metal(31)],[.08,0,rgb(3,3,5)]]){
      face(outline(z,-4,w+dr*2,h+dr*2,r+dr).map(([Z,Y])=>vertex([160+dx,Y,Z])),c)
    }
    if(w>6)face(outline(z,-4,w-3,.55,.25).map(([Z,Y])=>vertex([160.12,Y,Z])),metal(59))
  }
  function hinges() {
    for(const x of [-119,119]){
      const arc=(i,end)=>vertex([x+end, .55+4.38*cos(i*PI/32),-4.38*sin(i*PI/32)])
      const cap=[]
      for(let i=0;i<64;i++){
        const tone=round(35+99*exp(-((i-10)**2)/4)+17*cos(i*PI/32))
        face([arc(i,-14),arc(i,14),arc(i+1,14),arc(i+1,-14)],metal(tone))
        cap.push(arc(i,14))
      }
      face(cap,metal(25))
    }
  }
  function base() {
    // Invert the floor projection to evaluate a soft contact shadow in world units.
    for(let i=0;i<pixels.length;i++){
      const X=(i%width-ox)/scale-626,Y=((i/width|0)-oy)/scale-731
      const a=3.97+.00043*X,b=2.2-.00072*X,c=.154+.00043*Y,d=-.59-.00072*Y
      const e=X*1.00108-.36,f=Y*1.00108-40.14
      const x=(e*d-b*f)/(a*d-b*c),z=(a*f-e*c)/(a*d-b*c)
      const dist=max(0,Math.hypot(max(0,abs(x)-146),max(0,abs(z-104)-88))-12)
      const v=round(255-193*exp(-dist*dist/158)-55*exp(-dist*dist/1060))
      pixels[i]=rgb(v,v,min(255,v+round((255-v)*.023)))
    }
    shell([[-8.3,3],[-7.6,1,16],[-6.9,.2,28],[-6.5,0,45],[-.65,0,55],[-.28,0,90],[0,.36,207]],metal(98))
    port(42,12,4,1.5);port(63,12,4,1.5);port(85,5.2,5.2,2.6)
    plate(0,68,295,103,5,.015,ink)
    for(let row=0;row<6;row++){
      const widths=[[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,2],
        [1.5,1,1,1,1,1,1,1,1,1,1,1,1,2.5],[1.8,1,1,1,1,1,1,1,1,1,1,1,3.2],
        [2.4,1,1,1,1,1,1,1,1,1,1,3.6],[1,1,1,1.5,6,1.5,1,1,1,1]][row]
      let x=-144
      for(const size of widths){
        const cx=x+size*9,z=25.5+17*row,w=size*18-1.6
        plate(cx,z,w,15.4,1.8,.22,metal(53),3)
        plate(cx,z+.25,w-.5,14.7,1.6,.38,metal(22),3)
        if(size<4){
          plate(cx,z,3.5,1.25,.4,.39,metal(196),2)
          plate(cx-1.6,z,1.1,4,.4,.39,metal(196),2)
        }
        x+=size*18
      }
    }
    plate(0,161,124,70,4,.02,metal(52))
    plate(0,161,123,69,4,.04,metal(106))
    // Rear vent
    face(outline(0,-1.63,304,2.88,1).map(([x,y])=>vertex([x,y,-.04])),ink)
    hinges()
    // Studio strip reflections, evaluated once on the stationary aluminium.
    // Reconstruct height from the camera denominator and projected y.
    for(let i=0;i<depth.length;i++){
      if(!depth[i])continue
      const X=(i%width-ox)/scale-626,Y=((i/width|0)-oy)/scale-731
      const q=depth[i],e=X/q,f=Y/q,g=1/q-1
      const Z=(g+.00043*e/3.97)/(.00072+.00043*2.2/3.97)
      const x=(e-2.2*Z)/3.97
      const y=(.154*x-.59*Z-f)/4.46
      const c=pixels[i],lum=c&255
      if(lum<22 || lum>180)continue
      const grain=(((Math.imul(i,2654435761)>>>12)&255)/255-.5)*4
      let light=1
      if(y<-.22){
        if(x>159)light=.58+.48*exp(-(((Z-38)/92)**2))+.13*cos(y*.6)
        else if(Z<1)light=.74+.48*exp(-(((x+134)/90)**2))+.15*cos(y*.7)
      } else if(y<.1) {
        light=.58+.60*exp(-(((Z-127)/59)**2))+.18*exp(-(((x-150)/13)**2))
      }
      const boost=grain+(y>-.22 && y<.1 ? 12*exp(-(((Z-124)/57)**2)) : 0)
      pixels[i]=rgb(round(lum*light+grain),round(((c>>8)&255)*light+grain),
                    min(255,round(((c>>16)&255)*light+boost)))
    }
  }
  base()
  const staticPixels=pixels.slice(),staticDepth=depth.slice()
  return degrees=>{
    pixels.set(staticPixels);depth.set(staticDepth)
    angle=degrees
    shell([[0,1.1],[.3,.4,14],[.68,0,26],[4.05,0,42],[4.38,.05,79],[4.82,.56,221]],null)
    return pixels
  }
}
