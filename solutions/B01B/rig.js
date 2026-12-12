const clamp=x=>Math.min(1,Math.max(0,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const mix=(a,b,t)=>a+(b-a)*t;
const rad=Math.PI/180;
function rotate(x,y,a){const c=Math.cos(a),s=Math.sin(a);return [x*c-y*s,x*s+y*c]}
function rigid(x,y,ox,oy,dx,dy,a){const [u,v]=rotate(x-ox,y-oy,a);return [dx+u,dy+v]}
function blend(a,b,t){return [mix(a[0],b[0],t),mix(a[1],b[1],t)]}
// Tiempo, descenso de pelvis, desplazamiento, torso, brazo próximo, antebrazo,
// brazo lejano, antebrazo, talón, recogida de pies, inclinación de cabeza.
const keys=[
 [0,0,0,0,0,0,0,0,0,0,0],
 [.12,5,-2,1.3,1,-2,0,-1,0,0,-1],
 [.34,66,-19,8,18,-7,14,-7,0,0,-5],
 [.405,71,-20,8.5,20,-7,16,-7,1,0,-5],
 [.53,-10,0,-1,-18,-28,-18,-22,13,0,2],
 [.64,-12,6,-3,-34,-38,-34,-30,18,28,4],
 [.83,6,12,-4,-44,-47,-39,-38,3,69,4],
 [1.01,-3,8,-2,-31,-32,-28,-27,8,36,2],
 [1.15,-7,2,1,-13,-23,-10,-14,10,0,0],
 [1.29,60,-15,7,9,-20,13,-12,0,0,-5],
 [1.39,53,-13,6.6,14,-15,13,-9,0,0,-4],
 [1.60,-2,1,-.8,-3,-6,-2,-4,0,0,1.3],
 [1.83,0,0,0,0,0,0,0,0,0,0]
];
export const duration=keys.at(-1)[0];
function channel(t,j,i){
  const a=keys[i],b=keys[i+1],before=keys[Math.max(0,i-1)],after=keys[Math.min(keys.length-1,i+2)];
  const dt=b[0]-a[0],u=clamp((t-a[0])/dt);
  const tangent=(l,m,r)=> (m[j]-l[j])*(r[j]-m[j])>0?(r[j]-l[j])/(r[0]-l[0]):0;
  return mix(a[j],b[j],smooth(u))+dt*u*(1-u)*((1-u)*tangent(before,a,b)-u*tangent(a,b,after));
}
function makeLeg(near,body,air,heel,tuck) {
  const H=near?[749,607]:[831,602],K=near?[690,769]:[846,766],A=near?[672,888]:[830,881],toe=near?[685,1015]:[924,994];
  const hip=body(...H),footAngle=heel*rad*(near?.9:1);
  const ax=toe[0]+(near?-18:21)*tuck/69,ay=toe[1]+air-tuck*(near?1:.79);
  const ankle=rigid(...A,...toe,ax,ay,footAngle);
  const dx=ankle[0]-hip[0],dy=ankle[1]-hip[1],d=Math.hypot(dx,dy);
  const len=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
  const l1=len(H,K),l2=len(K,A);
  const along=(l1*l1-l2*l2+d*d)/(2*d),across=(near?1:-1)*Math.sqrt(Math.max(0,l1*l1-along*along));
  const knee=[hip[0]+(dx*along-dy*across)/d,hip[1]+(dy*along+dx*across)/d];
  function bone(p,q,v,w){
    const ang=Math.atan2(w[1]-v[1],w[0]-v[0])-Math.atan2(q[1]-p[1],q[0]-p[0]);
    return (x,y)=>rigid(x,y,...p,...v,ang);
  }
  const thigh=bone(H,K,hip,knee),shin=bone(K,A,knee,ankle);
  return (x,y)=>{
    const top=thigh(x,y),low=shin(x,y),foot=rigid(x,y,...A,...ankle,footAngle);
    let p=blend(top,low,smooth((y-K[1]+34)/68));
    p=blend(p,foot,smooth((y-A[1]+24)/42));
    return blend(body(x,y),p,smooth((y-611)/64));
  };
}
export function pose(t) {
  let i=0;while(i<keys.length-2 && t>keys[i+1][0])i++;
  const [pelvis,shift,tilt,arm,elbow,farArm,farElbow,heel,tuck,nod]=Array.from({length:10},(_,k)=>channel(t,k+1,i));
  const phase=clamp((t-.53)/.62),air=-207*4*phase*(1-phase);
  // Igualar la velocidad vertical de la pelvis a ambos lados del vuelo.
  // Los pies siguen anclados hasta el último instante del impulso.
  let down=pelvis;
  const speed=4*207/.62;
  if(t>=.405 && t<=.53){
    const u=(t-.405)/.125;
    down=mix(71,-10,smooth(u))+speed*.125*u*u*(1-u);
  }else if(t>=1.15 && t<=1.29){
    const u=(t-1.15)/.14;
    down=mix(-7,60,smooth(u))+speed*.14*u*(1-u)*(1-u);
  }
  const body=(x,y)=>rigid(x,y,786,602,786+shift,602+down+air,tilt*rad);
  const lag=Math.sin(phase*Math.PI*2)*4+Math.sin(clamp((t-1.15)/.45)*Math.PI*2)*2;
  const neck=body(776,319);
  const torso=(x,y)=>{
    if(y<337){
      const hair=smooth((147-y)/102)*smooth((Math.abs(x-776)-58)/75);
      const h=rigid(x+lag*hair,y+lag*.7*hair,776,319,...neck,(tilt+nod)*rad);
      return blend(h,body(x,y),smooth((y-296)/41));
    }
    const bag=smooth((675-x)/85)*smooth((y-370)/66);
    const hem=smooth((y-534)/64);
    return body(x+lag*(bag+.18*hem),y+lag*(bag*.8+hem*.48));
  };
  function makeArm(near){
    const S=near?[682,378]:[858,382],E=near?[647,510]:[894,511],shoulder=body(...S);
    // El brazo próximo abre hacia la izquierda durante el vuelo.
    const a=tilt+(near?-arm:farArm),b=a+(near?-elbow:farElbow);
    const upper=(x,y)=>rigid(x,y,...S,...shoulder,a*rad);
    const joint=upper(...E);
    return (x,y)=>blend(blend(body(x,y),upper(x,y),smooth((y-S[1]+9)/46)),
      rigid(x,y,...E,...joint,b*rad),smooth((y-E[1]+24)/48));
  }
  return {body:torso,nearLeg:makeLeg(true,body,air,heel,tuck),farLeg:makeLeg(false,body,air,heel,tuck),nearArm:makeArm(true),farArm:makeArm(false),air};
}
