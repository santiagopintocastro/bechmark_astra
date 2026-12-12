// Coordenadas en píxeles de la fotografía. Las curvas sólo delimitan texeles.
export const left = 528, width = 448, height = 1024;
function surface() {
  const c=document.createElement('canvas'); c.width=width;c.height=height;
  return c.getContext('2d',{willReadFrequently:true});
}
function mask(path) {
  const c=surface();c.translate(540-left,300);c.fill(new Path2D(path));
  return c.getImageData(0,0,width,height).data;
}
const sleeve = `M 141 66 C 128 65 124 78 117 93 Q 109 110 94 125
 C 84 135 80 142 84 158 Q 85 165 80 170 Q 61 178 66 193
 Q 70 200 68 209 Q 67 228 79 237 L 77 264 Q 59 264 60 286
 L 61 306 Q 55 325 60 352 Q 61 381 87 385 Q 103 395 116 385 Q 123 382 114 371 L 123 368 Q 136 362 133 343 Q 131 315 119 298 Q 123 280 115 274
 L 127 234 Q 139 238 143 219 Q 150 211 148 201 Q 159 190 162 178
 Q 163 156 162 140 Q 164 112 158 89 Q 155 72 141 66 Z`;
const farSleeve = `M 325 80 Q 328 99 330 115 L 334 173 Q 337 188 343 203
 L 352 227 Q 357 240 357 251 L 361 266 Q 373 281 365 301
 Q 361 322 360 344 Q 357 362 369 360 Q 368 378 386 373 Q 407 372 414 341 L 447 341 447 64 Z`;
const hem=[[0,610],[675,610],[683,603],[695,608],[771,608],[776,613],[790,614],[790.1,597],[846,593],[858,592],[862,606],[870,605],[870.1,600],[893,597],[900,586],[1536,586]];
function boundary(x) {
  let i=1;while(hem[i][0]<x)i++;
  const [a,b]=hem[i-1],[c,d]=hem[i];return b+(d-b)*(x-a)/(c-a);
}
export function split(image) {
  const ctx=surface();ctx.drawImage(image,-left,0);
  const original=ctx.getImageData(0,0,width,height).data;
  const near=mask(sleeve),far=mask(farSleeve);
  const names=['farLeg','nearLeg','farArm','body','nearArm'];
  const repair=[];
  const parts=Object.fromEntries(names.map(k=>[k,new ImageData(width,height)]));
  const copy=(part,i,src,opacity=1)=>{
    const dst=parts[part].data;
    dst[i]=original[src];dst[i+1]=original[src+1];dst[i+2]=original[src+2];dst[i+3]=original[src+3]*opacity;
  };
  for(let y=0;y<height;y++) {
    // Reconstrucción del margen oculto de la mochila con muestras de la misma fila.
    let armStart=-1,armEnd=-1;
    for(let u=0;u<width;u++)if(near[4*(y*width+u)+3]>127){if(armStart<0)armStart=u;armEnd=u;}
    // La pernera cambia de dirección a la altura de los gemelos.
    const splitLine=[[0,804],[655,804],[712,778],[759,773],[800,758],[850,750],[900,738],[1024,739]];
    const k=splitLine.findIndex(p=>p[0]>=y);
    const prev=splitLine[Math.max(0,k-1)],next=splitLine[k];
    const seam=prev[1]+(next[1]-prev[1])*(y-prev[0])/Math.max(1,next[0]-prev[0]);
    let farStart=-1,farEnd=-1;
    for(let u=0;u<width;u++)if(far[4*(y*width+u)+3]>127 && original[4*(y*width+u)+3]>135){
      if(farStart<0)farStart=u;farEnd=u;
    }
    for(let u=0;u<width;u++) {
      const i=4*(y*width+u),x=u+left;
      const n=near[i+3]/255,f=far[i+3]/255;
      if(n)copy('nearArm',i,i,n);
      if(f)copy('farArm',i,i,f);
      // Continuación de la manga situada originalmente detrás del chaleco.
      if(y>377 && y<518 && farStart>=0 && u<farStart) {
        const reach=24*Math.min(1,(y-377)/18,(518-y)/32);
        const delta=farStart-u;
        if(delta<reach && farEnd>farStart+2){
          const sample=farStart+1+Math.min(farEnd-farStart-2,delta);
          copy('farArm',i,4*(y*width+sample));
        }
      }
      const base=boundary(x);

      const leg=x<seam?'nearLeg':'farLeg';
      if(y>=base) {
        copy(leg,i,i,(1-n)*(1-f));
        // A narrow overlap at the inseam stays behind the nearer trouser leg.
        if(x<seam && x>seam-22 && y<730 && !n) {
          const s=u+Math.ceil(2*(seam-x));
          if(s<width)copy('farLeg',i,4*(y*width+s));
        }
      } else {
        copy('body',i,i,(1-n)*(1-f));
        if(y>base-22 && x>692 && x<876) {
          const sy=Math.min(650,Math.ceil(base+3+(base-y)*0.45));
          copy(leg,i,4*(sy*width+u));
        }
      }
      if(n>.01 && y<597 && armStart>=0) {
        const bag=y>408 && y<587 && original[4*(y*width+Math.max(0,armStart-3))+3]>130;
        const edge=y<409 ? armEnd-20 : y<574?armEnd-24 : 684-left;
        if(bag || u>edge) {
          const fromLeft=bag && (u<(armStart+armEnd)*.5 || armEnd+left<675);
          const sample=fromLeft?armStart-2-Math.min(11,u-armStart):armEnd+2+Math.min(11,armEnd-u);
          if(sample>=0 && sample<width){
            copy('body',i,4*(y*width+sample));
            if(parts.body.data[i+3]>100)repair.push(i);
          }
        }
      }
      if(f>.01 && y<577 && x<868+Math.max(0,y-398)*.17) {
        let s=u;while(s>0 && far[4*(y*width+s)+3]>1)s--;
        copy('body',i,4*(y*width+Math.max(0,s-2)));
      }
    }
  }
  // Interpolación armónica en el margen oculto. Los texeles visibles
  // alrededor de la manga actúan como condiciones de contorno fijas.
  const data=parts.body.data, work=new Float32Array(data);
  for(let pass=0;pass<150;pass++) {
    for(const i of repair){
      const neighbors=[i-4,i+4,i-4*width,i+4*width].filter(j=>data[j+3]>100);
      if(!neighbors.length)continue;
      for(let c=0;c<3;c++){
        let sum=0;for(const j of neighbors)sum+=work[j+c];
        work[i+c]+=1.45*(sum/neighbors.length-work[i+c]);
      }
    }
  }
  for(const i of repair){
    const y=Math.floor(i/(4*width)),x=i/4-y*width;
    // Recuperar el grano de lona de un tramo visible de la misma mochila.
    const mirror=(v,n)=>Math.abs((v%(2*n))-n);
    const donor=4*((522+mirror(y,32))*width+577-left+mirror(x,19));
    for(let c=0;c<3;c++){
      const local=(original[donor-8+c]+original[donor+8+c]+original[donor-8*width+c]+original[donor+8*width+c])*.25;
      data[i+c]=work[i+c]+(original[donor+c]-local)*.78;
    }
  }
  return parts;
}
