import {MAX_ANGLE} from './geometry.js';
import {renderer} from './renderer.js';

class DeskLaptop extends HTMLElement {
  #angle = 0;
  #speed = 0;
  #target = 0;
  #frame = 0;
  #previous = 0;
  #scene;
  #observer;

  constructor() {
    super();
    this.attachShadow({mode:'open'}).innerHTML = `
      <style>
        :host { display:block; height:100%; min-height:240px; position:relative }
        canvas { display:block; width:100%; height:100%; cursor:pointer }
        button, output { position:absolute; bottom:6%; left:50%; transform:translateX(-50%);
          padding:.85em 1.55em; border-radius:2em; white-space:nowrap; border:0;
          background:#292d2a; color:#fff; font:500 15px/1.3 system-ui,sans-serif }
        button { cursor:pointer; box-shadow:0 3px 8px #38291826 }
        button:focus-visible { outline:3px solid white; outline-offset:3px }
        output:empty { display:none }
      </style>
      <canvas role="img" aria-label="Closed laptop on a wooden desk"></canvas>
      <button type="button">Open laptop</button><output></output>`;
    this.canvas = this.shadowRoot.querySelector('canvas');
    this.button = this.shadowRoot.querySelector('button');
    this.canvas.onclick = this.button.onclick = () => this.setOpen(this.#target === 0);
  }

  get angle() { return this.#angle; }

  connectedCallback() {
    try {
      this.#scene = renderer(this.canvas);
    } catch (error) {
      this.shadowRoot.querySelector('output').textContent = error.message;
      this.button.hidden = true;
      return;
    }
    this.#observer = new ResizeObserver(() => this.#scene?.draw(this.#angle));
    this.#observer.observe(this.canvas);
    this.#scene.draw(this.#angle);
    if (this.#angle !== this.#target) this.#start();
  }

  disconnectedCallback() {
    this.#observer?.disconnect();
    cancelAnimationFrame(this.#frame);
    this.#frame = 0;
    this.#scene?.dispose();
    this.#scene = null;
  }

  setOpen(open) {
    this.#target = open ? MAX_ANGLE : 0;
    this.button.textContent = open ? 'Close laptop' : 'Open laptop';
    if (this.#scene && !this.#frame) this.#start();
  }

  #start() {
    this.#previous = performance.now();
    this.#frame = requestAnimationFrame(this.#tick);
  }

  #tick = now => {
    const dt = (now - this.#previous)/1000;
    this.#previous = now;
    // Exact critically damped spring step. Changing target preserves velocity.
    const delta = this.#angle - this.#target;
    const coefficient = this.#speed + 10*delta;
    const decay = Math.exp(-10*dt);
    this.#angle = this.#target + (delta + coefficient*dt)*decay;
    this.#speed = (this.#speed - 10*coefficient*dt)*decay;
    if ((Math.abs(this.#angle-this.#target)<.035 && Math.abs(this.#speed)<.35)
        || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.#angle = this.#target;
      this.#speed = this.#frame = 0;
      this.canvas.setAttribute('aria-label',(this.#target ? 'Open' : 'Closed')+' laptop on a wooden desk');
    } else {
      this.#frame = requestAnimationFrame(this.#tick);
    }
    this.#scene.draw(this.#angle);
  };
}
customElements.define('desk-laptop',DeskLaptop);
