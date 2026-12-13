import {buildModel, D, T, AXIS, REF, frame} from './geometry.js';

const vertexSource = `
attribute vec3 p,n,color;
attribute float surface,moving;
uniform vec2 viewport;
uniform float angle;
varying vec3 localPos, normal, tint;
varying float material;
const float yaw=.5734003, elev=.1513236, roll=.05297;
vec3 camera(vec3 v){
  float u=cos(yaw)*v.x+sin(yaw)*v.z;
  float depth=sin(yaw)*v.x-cos(yaw)*v.z;
  float h=cos(elev)*v.y-sin(elev)*depth;
  return vec3(u*cos(roll)-h*sin(roll),u*sin(roll)+h*cos(roll),
              5.461113-cos(elev)*depth-sin(elev)*v.y);
}
vec3 rotateLid(vec3 v,float a){
  return vec3(v.x,v.y*cos(a)+v.z*sin(a),v.z*cos(a)-v.y*sin(a));
}
void main(){
  vec3 world=rotateLid(p,angle*moving);
  world.y+=moving*${AXIS};
  normal=rotateLid(n,angle*moving);
  localPos=p; tint=color; material=surface;
  vec3 c=camera(world);
  vec2 pixel=vec2(612.9624,732.1502)*c.z+4095.1502*c.xy*vec2(1.,-1.);
  vec2 fit=2.*min(viewport.x/${frame[1]-frame[0]}.,viewport.y/${frame[3]-frame[2]}.)/viewport;
  vec2 center=vec2(${(frame[0]+frame[1])/2}.,${(frame[2]+frame[3])/2});
  gl_Position=vec4((pixel-center*c.z)*fit*vec2(1.,-1.),c.z-2.,c.z);
}`;
const fragmentSource=`
precision highp float;
varying vec3 localPos,normal,tint;
varying float material;
uniform sampler2D photo, legends;
uniform float angle;
float box(vec2 p,vec2 size,float r){
  vec2 d=abs(p)-size+r;
  return length(max(d,0.))+min(max(d.x,d.y),0.)-r;
}
vec3 socket(vec3 col,float center,float halfWidth,float halfHeight,float radius){
  float d=box(localPos.zy-vec2(center,-.0188),vec2(halfWidth,halfHeight),radius);
  col=mix(col,vec3(.48,.49,.52),1.-smoothstep(-.0003,.0018,d));
  col=mix(col,vec3(.032,.034,.043),1.-smoothstep(-.0016,0.,d));
  if(halfWidth>.02){
    float tongue=box(localPos.zy-vec2(center,-.0205),vec2(halfWidth*.70,.0013),.001);
    col=mix(col,vec3(.23,.24,.25),1.-smoothstep(-.0005,.0006,tongue));
  }
  return col;
}
void main(){
  vec3 n=normalize(normal), light=normalize(vec3(-.44,1.,-.66));
  vec3 base=tint*(.70+.35*max(dot(n,light),0.));
  if(material>5.5){
    vec2 p=localPos.xz;
    float d=box(p-vec2(0.,.622),vec2(.996,.616),.07);
    float contact=exp(-max(d,0.)*max(d,0.)/.00049);
    float broad=exp(-pow(max(box(p-vec2(-.023,.64),vec2(.99,.615),.095),0.),2.)/.0045);
    // Area-light approximation. Each strip casts a softer shadow with increasing height.
    float shade=0.;
    for(int i=0;i<24;i++){
      float z=(float(i)+.5)*${D}/24.,height=.044+z*sin(angle);
      vec2 center=vec2(-.17*height,z*cos(angle)+height*.19);
      float spread=.024+.14*height;
      float ds=box(p-center,vec2(.99,.027),.023);
      shade+=exp(-pow(max(ds,0.)/spread,2.))*.021/(.065+height);
    }
    gl_FragColor=vec4(.072,.081,.099,min(.62,.36*contact+.18*broad+.13*min(shade,1.)));return;
  }
  if(material>.5 && material<1.5){
    // Project the unrotated surface through the calibrated reference camera at its observed pose.
    // Sample within the photo's silhouette, extending the finish up to the narrow bevel.
    vec2 s=clamp(localPos.xz,vec2(-.940,.034),vec2(.940,${D}-.034));
    // Reflect the final narrow strip into valid metal grain instead of magnifying one texel.
    s+=s-localPos.xz;
    float z=s.y*cos(${REF})-${T}*sin(${REF});
    float y=${AXIS}+${T}*cos(${REF})+s.y*sin(${REF});
    float u=.840059*s.x+.542491*z;
    float depth=.542491*s.x-.840059*z;
    float h=.988573*y-.150747*depth;
    float w=5.461113-.988573*depth-.150747*y;
    vec2 uv=(vec2(612.9624,732.1502)+4095.1502/w*vec2(.998597*u-.052945*h,-.052945*u-.998597*h))/vec2(1672.,941.);
    base=texture2D(photo,uv).rgb*(1.+.055*(sin(angle)-sin(${REF})));
  }
  if(material>1.5 && material<2.5 && n.x>.99){
    base+=.045*(1.-localPos.z);
    base=socket(base,.191,.037,.010,.008);
    base=socket(base,.302,.037,.010,.008);
    base=socket(base,.421,.015,.013,.0129);
  }
  if(material>2.5 && material<3.5){
    float highlight=smoothstep(.35,1.35,localPos.z+.15*localPos.x);
    base=tint*(1.0+.51*highlight-.11*localPos.x);
  }
  if(material>3.5 && material<4.5){
    float ink=texture2D(legends,vec2((localPos.x+1.)*.5,localPos.z/${D})).r;
    base=mix(vec3(.079,.088,.109)+.017*localPos.z,vec3(.69,.71,.74),ink);
  }
  if(material>2.5 && material<4.5){
    // Soft occlusion beneath the lid, fading toward its elevated free edge.
    float extent=${D}*cos(angle)+.035;
    float covered=1.-smoothstep(extent-.1,extent+.08,localPos.z);
    base*=1.-.52*covered*exp(-localPos.z*tan(min(angle,1.50))*4.);
  }
  if(material>4.5 && material<5.5)base*=.74+.49*pow(max(0.,dot(n,normalize(vec3(.1,.8,-.4)))),6.);
  gl_FragColor=vec4(base,1.);
}`;

export async function makeRenderer(canvas) {
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
  if(!gl)throw Error('Esta vista necesita WebGL. Activa la aceleración gráfica del navegador.');
  const program=gl.createProgram();
  for(const [type,source] of [[gl.VERTEX_SHADER,vertexSource],[gl.FRAGMENT_SHADER,fragmentSource]]){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const keyLabels=[];
  const model=buildModel(keyLabels),floor=[];
  for(const [x,z] of [[-5,-4],[5,-4],[-5,4],[-5,4],[5,-4],[5,4]])floor.push(x,-.039,z,0,1,0,0,0,0,6,0);
  const data=new Float32Array(floor.length+model.length);data.set(floor);data.set(model,floor.length);
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  let offset=0;
  for(const [name,size] of [['p',3],['n',3],['color',3],['surface',1],['moving',1]]){
    const attr=gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,size,gl.FLOAT,false,44,offset);offset+=size*4;
  }
  const input=new Image();input.src=new URL('laptop.png',import.meta.url);await input.decode();
  const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,input);
  for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
  for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR);
  // Build the key legends once, with their baselines facing the typist.
  const sheet=document.createElement('canvas');sheet.width=2048;sheet.height=1024;
  const ctx=sheet.getContext('2d');ctx.fillStyle='black';ctx.fillRect(0,0,2048,1024);
  ctx.fillStyle='white';ctx.font='500 23px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  for(const key of keyLabels){
    ctx.save();ctx.translate((key.x+1)*1024,key.z/D*1024);ctx.scale(-1,1);
    ctx.fillText(key.label,0,0);ctx.restore();
  }
  const glyphs=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,glyphs);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,sheet);
  gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.uniform1i(gl.getUniformLocation(program,'legends'),1);
  const viewport=gl.getUniformLocation(program,'viewport'),angle=gl.getUniformLocation(program,'angle');
  gl.enable(gl.DEPTH_TEST);
  return {
    draw(radians){
      const scale=Math.min(devicePixelRatio||1,2);
      const width=Math.max(1,Math.round(canvas.clientWidth*scale)),height=Math.max(1,Math.round(canvas.clientHeight*scale));
      if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
      gl.viewport(0,0,width,height);gl.uniform2f(viewport,width,height);gl.uniform1f(angle,radians);
      gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES,0,data.length/11);
    },
    dispose(){gl.deleteTexture(texture);gl.deleteTexture(glyphs);gl.deleteBuffer(buffer);gl.deleteProgram(program);}
  };
}
