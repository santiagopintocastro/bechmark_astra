import {makeRenderer} from './render.js';
import {REF} from './geometry.js';

const reference=REF*180/Math.PI;
const paths={
  cube:'<path d="m12 2 8.5 4.8v10.3L12 22l-8.5-4.9V6.8z M3.5 6.8 12 12l8.5-5.2 M12 12v10"/>',
  open:'<path d="M4 17.5h16M5 15.4 16.7 5M15 5h3v3"/>',
  close:'<path d="M4 17.5h16M5 15.4 16.7 5M17 11v3h-3"/>',
  reference:'<path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4 M7.5 14.5h9l-1.6-5.7z"/>'
};
const icon=(name)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[name]+'</svg>';
const style=`
:host{display:block;color:#20242a;font-family:"Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;font-size:14px}
*{box-sizing:border-box}button,input{font:inherit}button{cursor:pointer}button:focus-visible,input:focus-visible{outline:3px solid #6c85ec;outline-offset:4px}
.panel{overflow:hidden;background:#fff;border:1px solid #d5d9de;border-radius:20px;box-shadow:0 12px 40px -30px #333d50}
.stage{position:relative;background:radial-gradient(ellipse at 48% 54%,#fff 30%,#f8f9fa 100%);height:clamp(360px,64vh,730px);isolation:isolate}
canvas{display:block;position:absolute;inset:0;width:100%;height:100%;cursor:pointer;touch-action:manipulation}
.top{position:absolute;z-index:1;inset:25px 28px auto;display:flex;align-items:flex-start;justify-content:space-between;pointer-events:none}
.view,.status{display:inline-flex;align-items:center;gap:8px;color:#535d69;font-size:12px;font-weight:550;letter-spacing:.015em}
svg{display:block;width:18px;height:18px;flex:none}.view svg{width:16px}
.status{background:#ffffffcc;border:1px solid #dce1e6;padding:6px 12px;border-radius:20px;font-size:11px;gap:7px}
.dot{width:6px;height:6px;background:#505b6a;border-radius:50%}
.status[data-motion="true"] .dot{background:#475bdf}
.mark{position:absolute;pointer-events:none;bottom:22px;width:9px;height:9px;border-bottom:1px solid #b9c1cb}
.mark.l{left:24px;border-left:1px solid #b9c1cb}.mark.r{right:24px;border-right:1px solid #b9c1cb}
.controls{border-top:1px solid #dce0e5;display:flex;align-items:center;padding:22px 28px;gap:26px}
.readout{min-width:76px}.label{display:block;color:#59636e;font-weight:600;font-size:11px;margin-bottom:3px}.num{font-variant-numeric:tabular-nums;font-weight:540;letter-spacing:-.055em;font-size:30px;line-height:1.15}
.rail{flex:1;min-width:60px;margin-right:6px}.slider{width:100%;display:block;margin:0;height:22px;appearance:none;background:transparent;cursor:pointer}
.slider::-webkit-slider-runnable-track{height:4px;border-radius:4px;background:linear-gradient(to right,#5266be var(--progress),#dce1e7 var(--progress))}
.slider::-moz-range-track{height:4px;border-radius:4px;background:#dce1e7}.slider::-moz-range-progress{height:4px;background:#5266be}
.slider::-webkit-slider-thumb{appearance:none;width:14px;height:14px;background:#353f57;border:3px solid white;box-shadow:0 0 0 1px #8f99a9;border-radius:50%;margin-top:-5px}
.slider::-moz-range-thumb{width:10px;height:10px;background:#353f57;border:2px solid white;border-radius:50%}
.ends{display:flex;justify-content:space-between;color:#697380;font-size:10px;font-variant-numeric:tabular-nums}
.buttons{display:flex;gap:9px}.action{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:1px solid #d8dce2;background:white;color:#374150;border-radius:9px;padding:12px 15px;font-size:13px;font-weight:570;white-space:nowrap;transition:background .16s}.action:hover{background:#f2f4f7}
.primary{min-width:132px;color:white;background:#252e3d;border-color:#252e3d}.primary:hover{background:#384660}
.error{position:absolute;inset:45% 12px auto;text-align:center}
@media(max-width:720px){.controls{display:grid;grid-template-columns:67px 1fr;padding:16px 18px;gap:12px}.buttons{grid-column:span 2}.action{flex:1}.stage{height:clamp(275px,48vh,440px)}.top{inset:16px 16px auto}.num{font-size:27px}.view{font-size:11px}.mark{bottom:15px}}
`;

export class LaptopViewer extends HTMLElement {
  #angle=0; #target=0; #velocity=0; #raf=0; #last=0; #renderer; #observer; #generation=0;
  constructor(){
    super();
    this.attachShadow({mode:'open'}).innerHTML=`<style>${style}</style><section class="panel" aria-label="Modelo interactivo del portátil">
    <div class="stage"><div class="top"><span class="view">${icon('cube')} Vista trasera ¾</span><span class="status"><i class="dot"></i><span class="state"></span></span></div>
    <canvas role="button" tabindex="0" aria-label="Abrir la tapa del portátil"></canvas><i class="mark l"></i><i class="mark r"></i><span class="error" role="alert"></span></div>
    <div class="controls"><div class="readout"><span class="label">Apertura</span><span class="num">0°</span></div>
    <div class="rail"><input class="slider" aria-label="Apertura en grados" type="range" min="0" max="110" step="0.1" value="0"><div class="ends"><span>0°</span><span>110°</span></div></div>
    <div class="buttons"><button class="action ref" type="button">${icon('reference')}Pose de referencia</button><button class="action primary" type="button"></button></div></div></section>`;
    this.$=s=>this.shadowRoot.querySelector(s);
    this.$('canvas').onclick=()=>this.toggle(); this.$('.primary').onclick=()=>this.toggle();
    this.$('canvas').onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)this.toggle();}};
    this.$('.ref').onclick=()=>this.moveTo(reference);
    this.$('.slider').oninput=e=>this.seek(+e.target.value);
  }
  async connectedCallback(){
    const generation=++this.#generation;
    this.#paint();
    try{
      const renderer=await makeRenderer(this.$('canvas'));
      if(this.#generation!==generation){renderer.dispose();return;}
      this.#renderer=renderer;
      this.#observer=new ResizeObserver(()=>this.#paint());this.#observer.observe(this.$('.stage'));
      this.#paint();
    }catch(error){this.$('.error').textContent=error.message;}
  }
  disconnectedCallback(){
    this.#generation++;this.#observer?.disconnect();this.#renderer?.dispose();this.#renderer=null;
    this.seek(this.#angle);
  }
  get angle(){return this.#angle;}
  get target(){return this.#target;}
  toggle(){this.moveTo(this.#target>=110?0:110);}
  #limit(value){
    const number=Number(value);if(!Number.isFinite(number))throw new TypeError('Ángulo no finito');
    return Math.max(0,Math.min(110,number));
  }
  seek(value){
    this.#angle=this.#target=this.#limit(value);this.#velocity=0;cancelAnimationFrame(this.#raf);this.#raf=0;this.#paint();
  }
  moveTo(value){
    this.#target=this.#limit(value);
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){this.seek(this.#target);return;}
    if(!this.#raf){this.#last=performance.now();this.#raf=requestAnimationFrame(t=>this.#step(t));}
    this.#paint();
  }
  #step(time){
    const dt=(time-this.#last)/1000;this.#last=time;
    const k=6.9,d=this.#angle-this.#target,b=this.#velocity+k*d,decay=Math.exp(-k*dt);
    this.#angle=this.#target+(d+b*dt)*decay;this.#velocity=(this.#velocity-k*b*dt)*decay;
    if(Math.abs(this.#angle-this.#target)<.015&&Math.abs(this.#velocity)<.10){this.seek(this.#target);return;}
    this.#paint();this.#raf=requestAnimationFrame(t=>this.#step(t));
  }
  #paint(){
    this.#renderer?.draw(this.#angle*Math.PI/180);
    const text=Number(this.#angle.toFixed(1)).toLocaleString('es-ES')+'°';
    this.$('.num').textContent=text;this.$('.slider').value=this.#angle;this.$('.slider').style.setProperty('--progress',this.#angle/1.1+'%');
    const closing=this.#target===110,action=closing?'Cerrar tapa':'Abrir tapa';
    if(this.$('.primary').textContent!==action)this.$('.primary').innerHTML=icon(closing?'close':'open')+action;
    this.$('canvas').setAttribute('aria-label',action);
    this.$('.status').dataset.motion=!!this.#raf;
    this.$('.state').textContent=this.#raf?(this.#target>this.#angle?'Abriendo':'Cerrando'):
      this.#angle===0?'Cerrado':this.#angle===110?'Abierto':Math.abs(this.#angle-reference)<.01?'Referencia':'Intermedio';
  }
}
if(!customElements.get('laptop-viewer'))customElements.define('laptop-viewer',LaptopViewer);
