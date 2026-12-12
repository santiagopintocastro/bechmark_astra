import {HINGE, laptopGeometry} from './geometry.js';

const vertex = `
attribute vec3 position, normal, color;
attribute float material;
uniform float angle, aspect, scale;
uniform vec3 pivot;
varying vec3 world, local, n, tint;
varying float surface;
vec3 swing(vec3 p) {
  float c = cos(angle), s = sin(angle);
  return vec3(p.x, c*p.y+s*p.z, -s*p.y+c*p.z);
}
void main() {
  local = position;
  world = pivot + swing(position);
  n = swing(normal);
  tint = color;
  surface = material;
  vec3 eye = vec3(3.9, 4.3, 7.6);
  vec3 forward = normalize(vec3(0., .80, -.13) - eye);
  vec3 right = normalize(cross(forward, vec3(0.,1.,0.)));
  vec3 up = cross(right, forward);
  vec3 d = world - eye;
  float z = dot(d, forward);
  gl_Position = vec4(dot(d,right)*scale/aspect, dot(d,up)*scale, 1.002*z-.20, z);
}`;

const fragment = `
precision highp float;
varying vec3 world, local, n, tint;
varying float surface;
uniform float lightOn;
float boxDistance(vec2 p, vec2 halfSize, float r) {
  vec2 q = abs(p)-halfSize+r;
  return length(max(q,0.))+min(max(q.x,q.y),0.)-r;
}
void main() {
  vec3 result;
  if (surface > 1.5) {
    vec2 p = world.xz;
    float shadow = boxDistance(p-vec2(.09,.08), vec2(2.20,1.37), .14);
    float grain = fract(sin(dot(mod(p, 20.),vec2(17.27,89.41)))*4385.37)-.5;
    float wood = sin(p.y*59.+.8*sin(p.x*1.6+p.y*4.));
    result = vec3(.84,.775,.682) * (1.-.25*exp(-max(shadow,0.)*4.))
      + (.008*wood + .008*grain)*(1.-smoothstep(3.,10.,length(p)));
  } else if (surface > .5) {
    vec2 uv = vec2(local.x/4.15+.5,(local.z-.25)/2.38);
    vec3 sky = mix(vec3(.69,.86,.78),vec3(.15,.43,.48),uv.y);
    float ridge = .47+.12*sin(uv.x*6.+.4)+.09*uv.x;
    sky = mix(sky,vec3(.24,.54,.50),1.-smoothstep(ridge-.002,ridge+.002,uv.y));
    ridge = .28+.11*cos(uv.x*5.+.8);
    sky = mix(sky,vec3(.075,.32,.34),1.-smoothstep(ridge-.002,ridge+.002,uv.y));
    float sun = length((uv-vec2(.72,.72))*vec2(4.15/2.38,1.));
    sky = mix(sky,vec3(.99,.88,.66),1.-smoothstep(.085,.088,sun));
    result = mix(vec3(.032,.045,.053),sky,lightOn);
  } else {
    vec3 light = normalize(vec3(-.5,1.,.65));
    vec3 view = normalize(vec3(3.9,4.3,7.6)-world);
    result = tint*(.63+.39*max(dot(normalize(n),light),0.))
      + .09*pow(max(dot(normalize(n),normalize(view+light)),0.),22.);
    if (local.y > .091 && local.y < .093 && n.y > -.36) {
      float edge = boxDistance(local.xz-vec2(0.,1.4),vec2(2.20,1.36),.115);
      result += .095*smoothstep(-.023,-.003,edge);
    }
  }
  gl_FragColor = vec4(result,1.);
}`;

export function renderer(canvas) {
  const gl = canvas.getContext('webgl', {antialias:true, alpha:false});
  if (!gl) throw Error('This demo requires WebGL.');
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const {base,lid} = laptopGeometry();
  const floor = [[-150,-150],[-150,150],[150,150],[-150,-150],[150,150],[150,-150]]
    .flatMap(([x,z]) => [x,0,z,0,1,0,1,1,1,2]);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(floor.concat(base,lid)),gl.STATIC_DRAW);
  for (const [name,size,offset] of [['position',3,0],['normal',3,3],['color',3,6],['material',1,9]]) {
    const id = gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(id);
    gl.vertexAttribPointer(id,size,gl.FLOAT,false,40,offset*4);
  }
  const u = Object.fromEntries(['angle','pivot','aspect','scale','lightOn']
    .map(name => [name,gl.getUniformLocation(program,name)]));
  gl.enable(gl.DEPTH_TEST);
  return {
    draw(degrees) {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      const ratio = Math.min(devicePixelRatio,2);
      if (canvas.width !== Math.round(w*ratio) || canvas.height !== Math.round(h*ratio)) {
        canvas.width = Math.round(w*ratio);
        canvas.height = Math.round(h*ratio);
      }
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clearColor(.84,.775,.682,1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(u.aspect,w/h);
      gl.uniform1f(u.scale,Math.min(3.25,3.05*w/h));
      gl.uniform1f(u.lightOn,Math.min(1,Math.max(0,(degrees-12)/38)));
      gl.uniform3f(u.pivot,0,0,0);
      gl.uniform1f(u.angle,0);
      const fixed = (floor.length+base.length)/10;
      gl.drawArrays(gl.TRIANGLES,0,fixed);
      gl.uniform3fv(u.pivot,HINGE);
      gl.uniform1f(u.angle,degrees*Math.PI/180);
      gl.drawArrays(gl.TRIANGLES,fixed,lid.length/10);
    },
    dispose() { gl.deleteBuffer(buffer); gl.deleteProgram(program); }
  };
}
