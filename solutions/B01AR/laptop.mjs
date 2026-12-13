import {renderer} from './model.mjs'
import {Motion} from './motion.mjs'

let texture
async function readTexture() {
  const image = new Image()
  image.src = new URL('./laptop.png', import.meta.url).href
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = image.naturalWidth
  canvas.height = image.naturalHeight
  const ctx = canvas.getContext('2d')
  ctx.drawImage(image, 0, 0)
  return ctx.getImageData(0, 0, canvas.width, canvas.height).data
}

export class GraphiteLaptop extends HTMLElement {
  #motion = new Motion()
  #request = 0
  #angle = 0
  #paint
  #source
  #observer = new ResizeObserver(() => this.#resize())

  constructor() {
    super()
    this.attachShadow({mode:'open'}).innerHTML = `
      <style>
        :host{display:block;position:relative;background:white;aspect-ratio:1950/1160}
        button,canvas{display:block;width:100%;height:100%}
        button{position:absolute;inset:0;background:white;cursor:pointer;border:none;padding:0;touch-action:manipulation}
        button:focus-visible{outline:2px solid #546cdb;outline-offset:-3px}
      </style>
      <button type="button" aria-label="Abrir portátil" aria-pressed="false" disabled>
        <canvas aria-hidden="true"></canvas>
      </button>`
    this.button = this.shadowRoot.querySelector('button')
    this.button.onclick = () => this.toggle()
  }

  async connectedCallback() {
    try {
      this.#source = await (texture ??= readTexture())
      if (!this.isConnected) return
      this.#observer.observe(this)
      this.#resize()
      this.button.disabled = false
      this.#tick()
    } catch (error) {
      this.button.textContent = 'No se pudo cargar laptop.png'
      console.error(error)
    }
  }

  disconnectedCallback() {
    this.#observer.disconnect()
    cancelAnimationFrame(this.#request)
    this.#paint = undefined
  }

  #resize() {
    const canvas = this.button.querySelector('canvas')
    const cssWidth = Math.min(this.clientWidth, this.clientHeight*1950/1160)
    if (!cssWidth) return
    const width = Math.min(2200, Math.round(cssWidth * Math.max(1.6,devicePixelRatio)))
    canvas.style.width = cssWidth+'px'
    canvas.style.height = cssWidth*1160/1950+'px'
    canvas.style.margin = 'auto'
    if (canvas.width===width && this.#paint) return
    canvas.width = width
    canvas.height = Math.round(width*1160/1950)
    const ctx = canvas.getContext('2d',{alpha:false})
    const frame = ctx.createImageData(width,canvas.height)
    const draw = renderer(width,canvas.height,this.#source,new Uint32Array(frame.data.buffer))
    this.#paint = angle => {
      draw(angle)
      ctx.putImageData(frame,0,0)
    }
    this.#paint(this.#angle)
  }

  get angle() { return this.#angle }
  get expanded() { return !!this.#motion.target }

  toggle() {
    if (this.button.disabled) return
    this.#motion.toggle(performance.now())
    this.button.setAttribute('aria-pressed',String(this.expanded))
    this.button.setAttribute('aria-label', this.expanded?'Cerrar portátil':'Abrir portátil')
    cancelAnimationFrame(this.#request)
    this.#tick()
  }

  #tick = () => {
    const {angle,done} = this.#motion.sample(performance.now())
    if (angle !== this.#angle) this.#paint?.(angle)
    this.#angle = angle
    this.dispatchEvent(new CustomEvent('pose',{detail:{angle,expanded:this.expanded,done}}))
    if (!done) this.#request = requestAnimationFrame(this.#tick)
  }
}
customElements.define('graphite-laptop',GraphiteLaptop)
