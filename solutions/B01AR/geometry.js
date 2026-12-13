// Local coordinates use half the chassis width as one unit. +Z points toward the palm rest.
export const D = 1.24379, H = .03841, T = .02819, AXIS = .00226;
export const REF = .36381;
export const frame = [-314, 1720, -367, 872];

export function buildModel(keyLabels) {
  const vertices = [];
  function vertex(p, n, color, surface, moving) {
    vertices.push(...p, ...n, ...color, surface, moving);
  }
  function triangle(a,b,c,color,surface,moving) {
    const u=b.map((v,i)=>v-a[i]), v=c.map((k,i)=>k-a[i]);
    const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    const length=Math.hypot(...n)||1;
    for(const p of [a,b,c]) vertex(p,n.map(k=>k/length),color,surface,moving);
  }
  function outline(x0,x1,z0,z1,r,y) {
    const ring=[];
    for(const [x,z,start] of [[x1-r,z1-r,0],[x0+r,z1-r,90],[x0+r,z0+r,180],[x1-r,z0+r,270]]) {
      for(let j=0;j<=10;j++) {
        const a=(start+j*9)*Math.PI/180;
        ring.push([x+r*Math.cos(a),y,z+r*Math.sin(a)]);
      }
    }
    return ring;
  }
  function face(ring,color,surface=0,moving=0,underside=false) {
    const center=ring.reduce((s,p)=>s.map((v,i)=>v+p[i]/ring.length),[0,0,0]);
    ring.forEach((p,i)=>{
      const q=ring[(i+1)%ring.length];
      triangle(center,underside?p:q,underside?q:p,color,surface,moving);
    });
  }
  function band(lower,upper,color,surface=0,moving=0) {
    lower.forEach((p,i)=>{
      const j=(i+1)%lower.length;
      triangle(p,upper[i],upper[j],color,surface,moving);
      triangle(p,upper[j],lower[j],color,surface,moving);
    });
  }
  function tray(x0,x1,z0,z1,r,y) {return outline(x0,x1,z0,z1,r,y);}
  const graphite=[.27,.28,.315], bevel=[.57,.58,.63], black=[.057,.059,.071];
  // The keyboard sits in an actual well. The tallest keys are under the closed lid.
  const body=(inset,y)=>outline(-1+inset,1-inset,inset,D-inset,.065-inset,y);
  const bottom=body(.012,-H), low=body(.004,-H+.005), wall=body(0,-H+.013), lip=body(0,-.002), deck=body(.002,0);
  face(bottom,black,0,0,true);band(bottom,low,[.12,.125,.14]);band(low,wall,graphite);
  band(wall,lip,graphite,2);band(lip,deck,bevel);
  const well=tray(-.918,.918,.115,.769,.023,0), bed=tray(-.91,.91,.12,.765,.018,-.012);
  band(well,deck,[.32,.334,.37],3);band(bed,well,[.11,.12,.14]);face(bed,black);
  const rows=[
    Array(16).fill(1),[1,1,1,1,1,1,1,1,1,1,1,1,1,1.8],
    [1.5,1,1,1,1,1,1,1,1,1,1,1,1,1.3],[1.8,1,1,1,1,1,1,1,1,1,1,1,2],
    [2.15,1,1,1,1,1,1,1,1,1,1,2.65],[1,1,1.25,1.25,5.9,1.3,1,1,1,1]
  ];
  const legends=[
    ['esc','F1','F2','F3','F4','F5','F6','F7','F8','F9','F10','F11','F12','⌁','◁','▷'],
    ['º','1','2','3','4','5','6','7','8','9','0',"'","¡",'⌫'],
    ['⇥','Q','W','E','R','T','Y','U','I','O','P','`','+','↵'],
    ['⇪','A','S','D','F','G','H','J','K','L','Ñ','´','↵'],
    ['⇧','Z','X','C','V','B','N','M',',','.','-','⇧'],
    ['ctrl','fn','alt','cmd','','cmd','alt','◀','▼','▶']
  ];
  rows.forEach((keys,row)=>{
    const step=1.79/keys.reduce((s,k)=>s+k,0);
    let x=-.895;
    const z=.132+row*.103;
    keys.forEach((w,i)=>{
      const end=x+w*step-.009;
      const foot=tray(-end,-x,z,z+.09,.009,-.010),cap=tray(-end+.003,-x-.003,z+.003,z+.087,.006,-.0009);
      band(foot,cap,[.094,.10,.118]);face(cap,[.084,.092,.11],4);
      keyLabels.push({x:-(x+end)/2,z:z+.044,label:legends[row][i]});
      x+=w*step;
    });
  });
  const pad=tray(-.34,.34,.808,1.183,.019,.00018),padInner=tray(-.337,.337,.811,1.18,.016,.00021);
  face(pad,[.163,.169,.193]);face(padInner,[.32,.334,.37],3);
  const lid=(inset,y)=>outline(-1+inset,1-inset,inset,D-inset,.064-inset,y);
  const inner=lid(.005,0),gasket=lid(.001,.0035),shell=lid(0,.009),edge=lid(0,T-.003),top=lid(.003,T);
  face(inner,[.039,.042,.05],0,1,true);band(inner,gasket,black,0,1);
  band(gasket,shell,[.105,.106,.12],0,1);band(shell,edge,[.245,.254,.285],0,1);
  band(edge,top,[.72,.735,.77],0,1);face(top,graphite,1,1);
  face(tray(-.968,.968,.065,D-.031,.025,-.0001),[.048,.057,.073],0,1,true);
  // Coaxial knuckles span the seam between the rear chassis rail and lid.
  for(const x of [-.745,.724]) {
    const length=.167;
    for(let i=0;i<48;i++) {
      const section=(u,t,r)=>[u,AXIS+r*Math.cos(t),r*Math.sin(t)];
      const a=i*Math.PI/24,b=(i+1)*Math.PI/24;
      const cuts=[[x-length/2-.003,.025],[x-length/2,.028],[x+length/2,.028],[x+length/2+.003,.025]];
      for(let j=1;j<cuts.length;j++){
        const [u,r]=cuts[j-1],[v,s]=cuts[j];
        const p=section(u,a,r),q=section(u,b,r),k=section(v,a,s),l=section(v,b,s);
        triangle(p,q,k,graphite,5,0);triangle(q,l,k,graphite,5,0);
      }
      for(const [u,r] of [cuts[0],cuts[3]])triangle([u,AXIS,0],section(u,a,r),section(u,b,r),black,0,0);
    }
  }
  return new Float32Array(vertices);
}
