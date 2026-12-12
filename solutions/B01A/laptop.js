import {width,depth,hinge,thickness,limit,keyboard,rotate,step} from './model.js'
import {geometry} from './geometry.js'
import {vertex,fragment} from './shaders.js'
import {deckMap,coverMap,displayMap} from './surfaces.js'

const yaw = .44, pitch = .54
const {cos,sin} = Math
const right = [cos(yaw),0,-sin(yaw)]
const up = [-sin(yaw)*sin(pitch),cos(pitch),-cos(yaw)*sin(pitch)]
const eye = [sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)]
const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2]

// Frame the entire motion with a fixed camera, including the closed pose.
function bounds(angle) {
  const points = []
  for (const x of [-width/2,width/2]) for (const z of [-depth/2,depth/2]) {
    points.push([x,0,z],[x,hinge,z],[x,...rotate(hinge,z,angle)],
      [x,...rotate(hinge+thickness,z,angle)])
  }
  return [right,up].map(axis => {
    const values = points.map(p => dot(axis,p)/(16-dot(eye,p)))
    const min = Math.min(...values), max = Math.max(...values)
    return {center:(min+max)/2,size:max-min}
  })
}
const closed = bounds(0), open = bounds(limit)

function renderer(gl) {
  const program = gl.createProgram()
  for (const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader,src)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader))
    gl.attachShader(program,shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  gl.enable(gl.DEPTH_TEST)
  gl.clearColor(.87,.818,.747,1)
  const keys = keyboard(), vertices = geometry(keys)
  const vertexCount = vertices.length/11
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW)
  let offset = 0
  for (const [name,size] of Object.entries({position:3,normal:3,color:3,surface:1,moving:1})) {
    const attr = gl.getAttribLocation(program,name)
    gl.enableVertexAttribArray(attr)
    gl.vertexAttribPointer(attr,size,gl.FLOAT,false,44,offset)
    offset += size*4
  }
  const uniform = name => gl.getUniformLocation(program,name)
  const maps = {keyboard:deckMap(keys),cover:coverMap(),display:displayMap()}
  Object.entries(maps).forEach(([name,canvas],i) => {
    gl.activeTexture(gl.TEXTURE0+i)
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas)
    for (const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    gl.uniform1i(uniform(name),i)
  })
  for (const [name,value] of Object.entries({right,up,eye})) gl.uniform3fv(uniform(name),value)
  const scale = uniform('scale'), center = uniform('center'), rot = uniform('rotation')
  const angle = uniform('angle'), power = uniform('power')
  return progress => {
    const w=gl.drawingBufferWidth, h=gl.drawingBufferHeight
    const focal = Math.min(.85*w/Math.max(closed[0].size,open[0].size),
      .81*h/Math.max(closed[1].size,open[1].size))
    gl.viewport(0,0,w,h)
    gl.uniform2f(scale,2*focal/w,2*focal/h)
    gl.uniform2f(center,open[0].center,open[1].center-.025*h/focal)
    const a=progress*limit
    gl.uniform2f(rot,cos(a),sin(a))
    gl.uniform1f(angle,a)
    gl.uniform1f(power,Math.min(1,Math.max(0,(progress-.49)*3)))
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.drawArrays(gl.TRIANGLES,0,vertexCount)
  }
}

class LaptopDemo extends HTMLElement {
  constructor() {
    super()
    this.attachShadow({mode:'open'}).innerHTML = `
      <style>
        :host {display:block; height:100%; min-height:200px}
        button,canvas {display:block; width:100%; height:100%}
        button {position:relative; border:none; padding:0; cursor:pointer;
          background:#e6d9c6; touch-action:manipulation; outline-offset:-4px}
        span {position:absolute; left:50%; bottom:4%; transform:translateX(-50%);
          font:500 14px system-ui; padding:9px 20px; border-radius:24px;
          color:#282520; background:#fff9; box-shadow:0 2px 8px #3920060c}
        button:hover span {background:#fffD}
        @media(max-height:500px) { span {bottom:1%; padding:4px 13px} }
      </style>
      <button type="button"><canvas></canvas><span>Abrir</span></button>`
    const button = this.shadowRoot.querySelector('button')
    const canvas = button.querySelector('canvas')
    const label = button.querySelector('span')
    const gl = canvas.getContext('webgl',{alpha:false,antialias:true})
    if (!gl) {
      label.textContent = 'Se necesita WebGL'
      button.disabled = true
      return
    }
    let draw = renderer(gl)
    let x = 0, v = 0, target = 0, last = 0
    const tick = time => {
      const dt = Math.max(0,time-last)/1000
      last=time
      ;[x,v] = step(x,v,target,dt)
      if (Math.abs(x-target)<.0002 && Math.abs(v)<.003) {
        x=target
        v=0
        this.frame=0
      } else this.frame=requestAnimationFrame(tick)
      draw(x)
    }
    button.onclick = () => {
      target = 1-target
      label.textContent = target ? 'Cerrar' : 'Abrir'
      if (!this.frame) {
        last=performance.now()
        this.frame=requestAnimationFrame(tick)
      }
    }
    canvas.addEventListener('webglcontextlost', event => event.preventDefault())
    canvas.addEventListener('webglcontextrestored', () => {
      draw = renderer(gl)
      draw(x)
    })
    this.resize = new ResizeObserver(() => {
      const ratio = Math.min(devicePixelRatio,2)
      canvas.width = Math.max(1,Math.round(canvas.clientWidth*ratio))
      canvas.height = Math.max(1,Math.round(canvas.clientHeight*ratio))
      draw(x)
    })
  }
  connectedCallback() { this.resize?.observe(this) }
  disconnectedCallback() { this.resize?.disconnect() }
}

customElements.define('laptop-demo',LaptopDemo)
