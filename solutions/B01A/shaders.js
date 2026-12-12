import {width,depth,hinge} from './model.js'

export const vertex = `
attribute vec3 position, normal, color;
attribute float surface, moving;
uniform vec3 right, up, eye;
uniform vec2 center, scale, rotation;
varying vec3 p, n, tint;
varying vec2 uv;
varying float material;

vec2 turn(vec2 v) {
  return mat2(rotation.x,-rotation.y,rotation.y,rotation.x)*v;
}

void main() {
  p = position;
  n = normal;
  tint = color;
  material = surface;
  uv = position.xz / vec2(${width},${depth}) + .5;
  if (moving > .5) {
    vec2 axis = vec2(${hinge},-${depth/2});
    p.yz = axis + turn(position.yz-axis);
    n.yz = turn(normal.yz);
  }
  float w = 16. - dot(p,eye);
  vec2 xy = vec2(dot(right,p),dot(up,p));
  gl_Position = vec4((xy-center*w)*scale,1.02*w-2.,w);
}`

export const fragment = `
precision highp float;
varying vec3 p, n, tint;
varying vec2 uv;
varying float material;
uniform sampler2D keyboard, cover, display;
uniform float power, angle;
uniform vec3 eye;

float noise(vec2 v) {
  vec3 q = fract(vec3(v.xyx) * .1031);
  q += dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float distanceToBase(vec2 v) {
  vec2 d = abs(v) - vec2(${width/2-.19},${depth/2-.19});
  return length(max(d,0.)) + min(max(d.x,d.y),0.) - .19;
}
vec3 desk() {
  vec2 q = p.xz;
  float grain = q.y + .026*sin(1.7*q.x+q.y) + .05*sin(q.x*.62-q.y*2.);
  float wood = noise(floor(vec2(q.x*.44,grain*189.)));
  vec3 c = vec3(.91,.855,.778) + .03*(wood-.5) + .009*sin(grain*95.);
  c += .034*(noise(gl_FragCoord.xy)-.5);
  float d = max(0.,distanceToBase(q));
  float offsetDistance = max(0.,distanceToBase(q-vec2(.17,-.14)));
  float shadow = .45*exp(-19.*d) + .18*exp(-3.2*d) + .18*exp(-5.*offsetDistance);
  vec2 lid = (q-vec2(.9,-3.3))/vec2(3.6,1.35);
  shadow += .19*sin(angle)*exp(-dot(lid,lid));
  float distance = length(q+vec2(3.,-1.));
  return mix(c*(1.-shadow) - .006*distance,vec3(.87,.818,.747),smoothstep(7.,19.,distance));
}
void main() {
  vec3 N = normalize(n);
  vec3 V = normalize(eye*16.-p);
  vec3 L = normalize(vec3(-.6,1.,.45));
  float gloss = pow(max(dot(normalize(V+L),N),0.),26.);
  vec3 c = tint;
  if (material > 3.5) {
    c = desk();
  } else if (material > 2.5) {
    vec2 screen = vec2(uv.x,1.-uv.y);
    c = mix(vec3(.028,.04,.063),texture2D(display,screen,-.5).rgb,power);
    c += .045*smoothstep(.35,.38,screen.y-.53*screen.x);
  } else {
    if (material > 1.5) c = texture2D(cover,uv,-.4).rgb;
    else if (material > .5) c = texture2D(keyboard,uv,-.55).rgb;
    if (p.x > 3.19 && p.y < .26) {
      // Pair of inset ports on the right-hand edge.
      float slot = length(vec2(max(0.,abs(abs(p.z+1.23)-.22)-.086),p.y-.17));
      c *= .16+.84*smoothstep(.03,.045,slot);
    }
    float light = .64 + .43*max(dot(N,L),0.) + .05*N.y;
    c = c*light + (.1*gloss + .13*pow(1.-abs(dot(N,V)),4.))*tint;
    if (material > .5 && material < 1.5) {
      float ao = exp(-1.6*(p.z+${depth/2})*sin(angle));
      c *= 1.-.33*ao;
      c += power*.045*ao*vec3(.3,.55,1.);
    }
    c += .018*(noise(gl_FragCoord.xy)-.5);
  }
  gl_FragColor = vec4(c,1.);
}`
