'use strict'
// All landmarks are in source pixels. Boundaries follow seams in the photograph.
const W=900,H=1390, ox=768-W/2, oy=322
const clamp=x=>Math.max(0,Math.min(x,1))
function smooth(a,b,x) {
  const t=clamp((x-a)/(b-a))
  return t*t*(3-2*t)
}
function line(...points) {
  return x=>{
    for(let i=2;i<points.length;i+=2){
      if(x<=points[i])return points[i-1]+clamp((x-points[i-2])/(points[i]-points[i-2]))*(points[i+1]-points[i-1])
    }
    return points.at(-1)
  }
}
function rotate(cx,cy,a,dx=0,dy=0) {
  const c=Math.cos(a),s=Math.sin(a)
  return (x,y)=>[cx+dx+(x-cx)*c-(y-cy)*s,cy+dy+(x-cx)*s+(y-cy)*c]
}
function blend(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}

const sleeveL=line(372,683,374,676,384,669,399,660,414,650,429,638,439,629,444,625,449,624,454,624,469,629,474,617,479,610,484,608,489,607,494,608,504,611,509,614,519,612,524,612,529,614,535,620,565,616,570,609,575,604,582,603,599,603,604,606,607,610,615,608,636,602,660,602,685,620,693,649)
const sleeveR=line(372,687,379,695,389,699,399,702,409,705,434,705,449,702,469,702,479,700,484,698,489,693,494,687,499,688,505,686,514,688,519,688,524,685,529,681,534,679,539,675,542,668,567,657,575,659,593,658,601,656,607,657,620,675,658,671,664,668,667,664,668,652,673,654,679,661,682,661,685,659,688,656)
const farEdge=line(370,856,380,865,406,870,451,871,467,871,482,876,501,889,516,895,537,900,557,903,569,896,589,900,611,896,651,899,661,902,672,909)
const hem=line(676,603,685,609,715,606,776,609,777,616,789,616,791,595,854,591,859,605,870,605,871,600,887,599,896,596)
const collar=line(630,302,683,309,705,309,725,314,744,323,790,319,807,318,823,313,846,306)
const split=line(580,811,665,803,714,779,764,771,835,752,952,745)
const packEdge=line(396,647,401,714,416,724,542,716,587,687,600,680)
const armInside=line(383,844,390,829,406,824,426,826,452,833,467,843,478,844,494,853,504,864,522,879,537,885,551,889,568,896)
const coatEdge=line(400,652,460,686,508,702,566,671,577,675,582,681,615,677)

// Cut independent texture patches. When a limb swings away, extend the nearest
// fabric into the newly exposed strip by reflection inside its own boundary.
function buildRig(image) {
  const parts=[]
  function patch(name,x0,y0,x1,y1,sample) {
    const w=x1-x0,h=y1-y0,pixels=new Uint8ClampedArray(w*h*4)
    for(let y=y0+1;y<y1-1;y++) for(let x=x0+1;x<x1-1;x++){
      const src=sample(x,y)
      if(!src)continue
      const [u,v,shade=1,opacity=1]=src
      const i=4*(Math.round(u)+1536*Math.round(v)),o=4*(x-x0+w*(y-y0))
      const alpha=clamp((image[i+3]-5)/247)*opacity
      for(let j=0;j<3;j++)pixels[o+j]=image[i+j]*alpha*shade
      pixels[o+3]=255*alpha
    }
    const nx=Math.ceil(w/10),ny=Math.ceil(h/10)
    const grid=[]
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const u=.5+(w-1)*i/nx,v=.5+(h-1)*j/ny
      grid.push({x:x0+u,y:y0+v,u:u-.5,v:v-.5})
    }
    const faces=[]
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
      const k=j*(nx+1)+i,l=k+nx+1
      faces.push(k,k+1,l,l,k+1,l+1)
    }
    parts.push({name,w,pixels,grid,faces})
  }
  patch('farArm',791,364,965,681,(x,y)=>{
    const edge=farEdge(y)
    if(y<383||y>672||x<armInside(y)||y>649&&x<farEdge(y))return
    if(x>=edge || y>=569)return [x,y]
    const width=Math.max(2,Math.min(19,(y-402)*.56))
    const offset=Math.min(width,(edge-x)*.55)
    return y<412?[873+offset,421,.86]:[edge+2+offset,y,.97-.25*clamp((edge-x)/31)]
  })
  patch('pack',557,395,728,604,(x,y)=>{
    if(x>packEdge(y))return
    const l=sleeveL(y)
    if(x<l-2)return [x,y]
    if(y<400&&x>656)return
    if(y>565 && x<585+(y-565)*2.55)return
    // Sample navy cloth from the exposed part of the backpack.
    const u=578+Math.abs((x+y*.08)%31-15)
    const v=528+Math.abs(y%45-22)
    return [u,v,.97-.44*clamp((x-l)/64)]
  })
  for(const near of [false,true])patch(near?'nearLeg':'farLeg',near?590:726,570,near?828:962,1024,(x,y)=>{
    const edge=split(y)
    if(y<hem(x)-20||y<640&&(x<687||x>880))return
    if(near?x>edge:x<edge-12*(1-smooth(660,715,y)))return
    if(y<hem(x))return [x,hem(x)+2+(hem(x)-y)*.45,.8]
    if(y<690&&x<=sleeveR(y)+1)return
    if(y<652&&x<684)return
    if(y>=652&&y<690&&x<line(652,682,661,672,676,663,690,654)(y))return
    if(y<673&&x>=farEdge(y)-2)return
    if(y>=640&&y<684&&x>line(640,880,647,880,655,892,666,899,684,909)(y))return
    if(y>=652&&y<690&&x<688&&image[4*(x+y*1536)+3]<100)return [x+14,y]
    return [x,y]
  })
  patch('torso',615,286,912,624,(x,y)=>{
    if(y<collar(x)-((x>=744&&x<=795)?11:0)||y>hem(x))return
    if(y>399&&x<coatEdge(y))return
    if(y>=370&&x>=farEdge(y))return
    const r=sleeveR(y)
    if(y>=370&&y<398&&x>=sleeveL(y)&&x<=r)return [r+2,y,.87]
    if(y>=398&&y<494&&x<r+1)return
    if(y>=494&&y<547&&x>=sleeveL(y)-1&&x<=r){
      return [r+2+Math.min(6,(r-x)*.4),y,.76]
    }
    if(y>400&&x<sleeveL(y))return
    return [x,y]
  })
  patch('head',540,0,932,370,(x,y)=>{
    if(y<=collar(x))return [x,y]

  })
  patch('nearArm',593,366,715,698,(x,y)=>{
    if(y<372||y>688||x<sleeveL(y)||x>sleeveR(y))return
    return [x,y]
  })
  return parts
}

// Monotone cubic tracks. Slopes vanish at extrema, with a prescribed
// velocity where the planted body meets the ballistic phase.
function track(keys,t){
  const n=keys.length-1
  const slope=i=>(keys[i+1][1]-keys[i][1])/(keys[i+1][0]-keys[i][0])
  function tangent(i){
    if(keys[i][2]!=null)return keys[i][2]
    if(i===0||i===n)return 0
    const a=slope(i-1),b=slope(i)
    return a*b>0?2*a*b/(a+b):0
  }
  if(t<=keys[0][0])return keys[0][1]
  for(let i=0;i<n;i++)if(t<=keys[i+1][0]){
    const h=keys[i+1][0]-keys[i][0],u=(t-keys[i][0])/h
    return keys[i][1]+u*u*(3-2*u)*(keys[i+1][1]-keys[i][1])
      +h*u*(1-u)*((1-u)*tangent(i)-u*tangent(i+1))
  }
  return keys[n][1]
}
const duration=1.94
function pose(t){
  const curve=(...keys)=>track([[0,0],...keys,[duration,0]],t)
  const flight=clamp((t-.55)/.64),lift=4*flight*(1-flight)
  const drop=t<.55?track([[0,0],[.105,-5],[.36,78],[.46,59],[.55,-24,-1380]],t)
    :t<=1.19?-24-221*lift:track([[1.19,-24,1380],[1.235,34],[1.345,72],[1.64,-5],[1.87,0]],t)
  const bend=curve([.105,-.05],[.36,1],[.55,0],[1.19,0],[1.345,.92],[1.64,-.055],[1.87,0])
  const dx=-40*bend+curve([.35,0],[.55,4],[.88,10],[1.19,3],[1.38,0],[1.75,0])
  const angle=curve([.095,-.025],[.38,.214],[.59,-.068],[.88,-.038],[1.17,.064],[1.38,.19],[1.67,-.025],[1.86,0])
  const lag=curve([.18,3],[.4,-5],[.55,8],[.71,0],[1.13,-9],[1.345,9],[1.57,-3],[1.79,1])
  const body=rotate(782,601,angle,dx,drop)
  const neck=body(766,326)
  const nod=curve([.095,-.024],[.409,.158],[.65,-.102],[.96,-.046],[1.23,.062],[1.413,.152],[1.69,-.028],[1.9,0])
  const head=rotate(766,326,nod,neck[0]-766,neck[1]-326+lag*.23)
  const swing=curve([.11,-.18],[.356,.67],[.49,.42],[.75,1.36],[.9,1.48],[1.17,.82],[1.38,.43],[1.61,-.12],[1.82,.045])
  const reach=curve([.12,-.12],[.36,.12],[.56,-1.02],[.77,-1.84],[.93,-1.72],[1.18,-.9],[1.35,-.73],[1.61,.14],[1.83,-.04])
  function arm(near){
    const [sx,sy,ex,ey]=near?[681,391,656,501]:[846,398,894,502]
    const shoulder=body(sx,sy)
    const upper=rotate(sx,sy,near?swing:reach,shoulder[0]-sx,shoulder[1]-sy)
    const elbow=upper(ex,ey)
    const a=near?curve([.14,-.38],[.38,.49],[.48,.21],[.76,2.01],[.92,2.23],[1.23,.97],[1.42,.09],[1.61,-.34],[1.83,.045])
      :curve([.165,-.26],[.35,-.52],[.58,-1.46],[.79,-2.36],[.96,-2.13],[1.22,-.91],[1.4,-1.13],[1.67,.04],[1.87,0])
    const lower=rotate(ex,ey,a,elbow[0]-ex,elbow[1]-ey)
    return (x,y)=>blend(upper(x,y),lower(x,y),smooth(472,528,y))
  }
  const tuck=curve([.55,0],[.855,1],[.98,.84],[1.19,0],[1.8,0])
  function leg(near){
    const [hx,kx,ax,tx,ty]=near?[743,702,674,695,1016]:[834,837,824,935,998]
    const hy=611,ky=767,ay=869
    const toe=curve([.46,0],[.55,1],[.68,1.25],[.98,1.1],[1.19,1],[1.24,0],[1.8,0])
    const footAngle=toe*(near?.16:.17)+tuck*(near?.24:.28)
    const up=-221*lift
    const foot=rotate(tx,ty,footAngle,(near?-77:21)*tuck,up-(near?76:36)*tuck)
    const ankle=foot(ax,ay)
    const knee=[kx+dx+(near?6:71)*bend+(near?41:64)*tuck,
                ky+.41*drop+.59*(ankle[1]-ay)-(near?9:4)*tuck]
    const hip=[hx+dx,hy+drop]
    // The projected length changes as the knee comes towards the camera.
    function bone(x0,y0,x1,y1,a,b){
      const theta=Math.atan2(b[1]-a[1],b[0]-a[0])-Math.atan2(y1-y0,x1-x0)
      const c=Math.cos(theta*.43),s=Math.sin(theta*.43)
      return (x,y)=>{
        const u=(y-y0)/(y1-y0),w=x-x0-(x1-x0)*u
        return [a[0]+(b[0]-a[0])*u+w*c,a[1]+(b[1]-a[1])*u+w*s]
      }
    }
    const thigh=bone(hx,hy,kx,ky,hip,knee)
    const shin=bone(kx,ky,ax,ay,knee,ankle)
    return (x,y)=>{
      const pelvis=body(x,y)
      const upper=blend(pelvis,thigh(x,y),smooth(597,696,y))
      if(!near)upper[1]+=bend*11*smooth(820,880,x)*smooth(615,670,y)*(1-smooth(670,741,y))
      const lower=blend(shin(x,y),foot(x,y),smooth(833,887,y))
      return blend(upper,lower,smooth(723,800,y))
    }
  }
  return {
    lift,nearLeg:leg(true),farLeg:leg(false),nearArm:arm(true),farArm:arm(false),
    pack:(x,y)=>body(x-lag*.42,y+lag*.85),
    torso:(x,y)=>body(x,y+lag*.42*smooth(510,600,y)),
    head:(x,y)=>head(x,y+lag*.7*(1-smooth(30,147,y)) +lag*.36*(1-smooth(573,657,x)))
  }
}


// Scan-convert textured triangles with a half-open edge rule so that a
// shared edge belongs to exactly one triangle, including at the joints.
function drawRig(parts,t,dst) {
  dst.fill(0)
  const transforms=pose(t)
  for(const {grid,faces,name,w,pixels} of parts){
    const map=transforms[name]
    for(const v of grid){
      const p=map(v.x,v.y)
      v.X=p[0]-ox-.5;v.Y=p[1]+oy-.5
    }
    for(let k=0;k<faces.length;k+=3){
      let a=grid[faces[k]],b=grid[faces[k+1]],c=grid[faces[k+2]]
      if(a.Y>b.Y)[a,b]=[b,a]
      if(b.Y>c.Y)[b,c]=[c,b]
      if(a.Y>b.Y)[a,b]=[b,a]
      const bx=b.X-a.X,by=b.Y-a.Y,cx=c.X-a.X,cy=c.Y-a.Y
      const det=bx*cy-cx*by
      if(Math.abs(det)<.001)continue
      const du=((b.u-a.u)*cy-(c.u-a.u)*by)/det
      const dv=((b.v-a.v)*cy-(c.v-a.v)*by)/det
      for(let y=Math.max(0,Math.ceil(a.Y));y<c.Y&&y<H;y++){
        const f=(y-a.Y)/cy,xl=a.X+cx*f
        const xr=y<b.Y?a.X+bx*(y-a.Y)/by:b.X+(c.X-b.X)*(y-b.Y)/(c.Y-b.Y)
        const x0=Math.max(0,Math.ceil(Math.min(xl,xr))),end=Math.min(W,Math.max(xl,xr))
        let u=a.u+(c.u-a.u)*f+(x0-xl)*du,v=a.v+(c.v-a.v)*f+(x0-xl)*dv
        for(let x=x0;x<end;x++,u+=du,v+=dv){
          const i=u|0,j=v|0,p=4*(i+j*w),q=p+4*w
          if(!(pixels[p+3]|pixels[p+7]|pixels[q+3]|pixels[q+7]))continue
          const rx=u-i,ry=v-j,l=(1-rx)*(1-ry),r=rx*(1-ry),s=(1-rx)*ry,h=rx*ry
          const idx=4*(x+y*W)
          const alpha=l*pixels[p+3]+r*pixels[p+7]+s*pixels[q+3]+h*pixels[q+7]
          const keep=(1-alpha/255)*dst[idx+3]
          const total=alpha+keep
          if(total<.5)continue
          for(let m=0;m<3;m++){
            const color=l*pixels[p+m]+r*pixels[p+4+m]+s*pixels[q+m]+h*pixels[q+4+m]
            dst[idx+m]=(255*color+keep*dst[idx+m])/total
          }
          dst[idx+3]=total
        }
      }
    }
  }
  return transforms.lift
}

