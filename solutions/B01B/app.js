import {split} from './layers.js';
import {pose,duration} from './rig.js';
import {renderer} from './render.js';

const button=document.querySelector('#jump'),canvas=document.querySelector('canvas');
try{
  const image=new Image();image.src=new URL('./character.png',import.meta.url);await image.decode();
  const draw=renderer(canvas,split(image));
  let start=null,time=0;
  function paint(now){
    if(start===null)return;
    time=Math.min(duration,(now-start)/1000);
    draw(pose(time));
    if(time<duration)requestAnimationFrame(paint);
    else {start=null;time=0;button.removeAttribute('aria-disabled');}
  }
  function jump(){
    if(start!==null)return;
    start=performance.now();button.setAttribute('aria-disabled','true');requestAnimationFrame(paint);
  }
  new ResizeObserver(()=>draw(pose(time))).observe(canvas);
  draw(pose(0));button.disabled=false;
  button.addEventListener('click',jump);
  document.addEventListener('keydown',e=>{
    if(e.code==='Space'){e.preventDefault();if(!e.repeat)jump();}
  });
}catch(error){
  document.querySelector('#status').textContent=error.message;
  console.error(error);
}
