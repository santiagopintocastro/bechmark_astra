"use strict";
const $ = id => document.getElementById(id);
const paths = {
  expand:"M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5",collapse:"M3 8h5V3m8 0v5h5M8 21v-5H3m13 5v-5h5",
  clock:"M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 6v6l4 2",
  scan:"M8 4H4v4m12-4h4v4M4 16v4h4m8 0h4v-4M7 16l4-5 3 3 2-2 2 4",
  left:"m14.5 6-6 6 6 6",right:"m9.5 6 6 6-6 6",
  weather:"M5 19a4 4 0 0 1 0-8 5 5 0 0 1 9.5-.5A4.5 4.5 0 1 1 16 19ZM13 6a4 4 0 0 1 6 5m-2-9v2m5 1-1 1",
  thermo:"M10 14.5V5a2.5 2.5 0 0 1 5 0v9.5a4.5 4.5 0 1 1-5 0Zm2.5-6v8.8",drop:"M12 2S5 10 5 14.5a7 7 0 1 0 14 0C19 10 12 2 12 2Zm-3.5 13a3.5 3.5 0 0 0 3.5 3.5",
  calendar:"M4 6h16v15H4zM8 3v5m8-5v5M4 11h16m-12 4h3",checklist:"M9 5h11v15H4V5h2m2-2h8v4H8zM8 13l2.5 2.5L16 10",
  message:"M4 4h16v12H9l-5 4ZM8 9h8m-8 3h5",plus:"M12 5v14M5 12h14",check:"m5 12 4 4 10-10",
  radio:"M3 7a9 9 0 0 0 0 10m3-8a5 5 0 0 0 0 6m12-6a5 5 0 0 1 0 6m3-8a9 9 0 0 1 0 10m-9-6a1 1 0 1 0 .1 0",
  close:"m6 6 12 12M6 18 18 6",send:"m3 11 18-8-7 18-3-7Zm8 3 5-6"
};
function icon(name){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(node=>node.innerHTML=icon(node.dataset.icon));

// Small pixel portraits share a grid and a palette per crew member.
const people = {
 Leo:['#6d6c95','#e1aa89','#513740','#ab9cdf','short'],
 Inés:['#8f665e','#e7ac88','#573e3b','#adc2a9','long'],
 Noa:['#a68250','#bc805f','#413132','#f6bd63','curl'],
 Álex:['#657e8c','#ecb899','#866046','#90c9cb','glasses']
};
function portrait(name){
 const [bg,skin,hair,shirt,style]=people[name];
 const rect=(x,y,w,h,fill)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'"/>';
 const locks={short:'M6 12V6h3V4h9v2h3v7h-3V9h-5v2H9v2Z',long:'M5 19V8h2V5h3V4h8v2h3v3h1v11h-4V9h-3v2H9v9Z',curl:'M5 12V8h1V6h2V4h3V3h3v1h4V3h2v3h2v3h-1v3h-3V9H9v4Z',glasses:'M6 11V7h2V5h4V3h6v2h3v5h-3V8h-6v2H9v2Z'};
 return '<svg class="face" aria-hidden="true" viewBox="0 0 28 28" shape-rendering="crispEdges">'+rect(0,0,28,28,bg)+rect(7,22,14,7,shirt)+rect(4,25,20,4,shirt)+rect(12,18,5,6,skin)+rect(8,7,12,12,skin)+rect(10,18,8,3,skin)+rect(7,12,14,3,skin)+'<path fill="'+hair+'" d="'+locks[style]+'"/>'+rect(10,12,2,2,hair)+rect(16,12,2,2,hair)+rect(13,17,3,1,'#975f51')+(style==='glasses'?'<path d="M8 11h5v4H8zM15 11h5v4h-5zM13 12h2" fill="none" stroke="#394252"/>':'')+'</svg>'
}
$('crew-faces').innerHTML=Object.keys(people).map(portrait).join('');
const key='orbita-vega-v1';
function read(keyName,fallback){
 try{return JSON.parse(localStorage.getItem(key+keyName))??fallback}catch{return fallback}
}
function save(keyName,data){try{localStorage.setItem(key+keyName,JSON.stringify(data))}catch{/* Session state remains usable. */}}
const epoch=Date.UTC(2025,9,14,18,42), start=performance.now(), dayMs=86400000;
const now=()=>new Date(epoch+performance.now()-start);
const locale=options=>new Intl.DateTimeFormat('es-ES',{timeZone:'UTC',...options});
const dayLabel=locale({weekday:'long',day:'numeric',month:'long'});
const shortDate=locale({day:'numeric',month:'short'});
const hhmm=locale({hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
let visibleDay=-1,offset=0;
function tick(){
 const date=now();$('clock').textContent=hhmm.format(date);$('seconds').textContent=String(date.getUTCSeconds()).padStart(2,'0');
 if(date.getUTCDate()!==visibleDay){
  visibleDay=date.getUTCDate();const label=dayLabel.format(date);$('today').textContent=label[0].toUpperCase()+label.slice(1);renderAgenda()
 }
}
const schedule={
 '2025-10-12':[['11:00','Paseo por el valle','Familia · Mirador']],
 '2025-10-13':[['17:00','Taller de dibujo','Noa · Centro cultural'],['20:30','Cine en casa','Familia · Salón']],
 '2025-10-14':[['17:30','Entrenamiento de Noa','Pista del barrio'],['19:00','Clase de guitarra','Leo · Escuela de música'],['20:30','Cena en familia','Todos · En casa']],
 '2025-10-15':[['09:00','Desayuno con Alba','Inés · Plaza del Sol'],['18:15','Partido de baloncesto','Noa · Polideportivo']],
 '2025-10-16':[['18:00','Club de lectura','Álex · Biblioteca']],
 '2025-10-17':[['19:30','Noche de juegos','Todos · Salón']],
 '2025-10-18':[['11:00','Visita al planetario','Familia · Centro de ciencias']]
};
function renderAgenda(){
 const date=new Date(now().getTime()+offset*dayMs);
 $('day').textContent=offset===0?'Hoy':shortDate.format(date);
 $('day').title=dayLabel.format(date);
 const events=schedule[date.toISOString().slice(0,10)]||[];
 $('events').innerHTML=events.length?events.map(([time,name,where],i)=>'<li class="event" style="--tint:'+['#ffac72','#baade9','#8ed8ca'][i]+'"><time>'+time+'</time><span class="event-dot"></span><div><strong>'+name+'</strong><small>'+where+'</small></div></li>').join(''):'<li class="empty">Día libre de planes.</li>'
}
$('prev-day').onclick=()=>{offset--;renderAgenda()};$('next-day').onclick=()=>{offset++;renderAgenda()};tick();setInterval(tick,1000);
const scenes=[['hesperia','Valle de Hesperia','Un planeta anillado sobre las montañas cobrizas de Hesperia'],['nereida','Cumbres de Nereida','Un gigante de color jade sobre las cumbres de Nereida'],['umbra','Cordillera de Umbra','Anillos plateados sobre un horizonte violeta en Umbra']];
let scene=0;
function changeScene(step){
 scene=(scene+step+scenes.length)%scenes.length;const [file,title,description]=scenes[scene];
 $('landscape').src=file+'.svg';$('landscape').alt=description;$('scene-caption').innerHTML='0'+(scene+1)+' / 03 <b>'+title+'</b>'
}
$('prev-scene').onclick=()=>changeScene(-1);$('next-scene').onclick=()=>changeScene(1);
const tasks=[['Regar las plantas','Inés'],['Preparar las mochilas','Leo y Noa'],['Dar de comer a Nube','Álex']];
const stored=read('tasks',null);
const completed=Array.isArray(stored)&&stored.length===tasks.length&&stored.every(x=>typeof x==='boolean')?stored:[false,false,true];
function renderTasks(){
 const count=completed.filter(Boolean).length, percent=Math.round(count/tasks.length*100);
 $('task-count').textContent=count+' / '+tasks.length;$('task-count').ariaLabel=count+' de '+tasks.length+' completadas';
 $('progress-value').textContent=percent+' %';$('progress').style.width=percent+'%';
 tasks.forEach(([name,owner],i)=>{
  let button=$('task-'+i);
  if(!button){
   button=document.createElement('button');button.className='task';button.id='task-'+i;
   button.innerHTML='<span class="box"></span><span><span class="task-name">'+name+'</span><span class="task-owner">'+owner+'</span></span>';
   button.onclick=()=>{completed[i]=!completed[i];save('tasks',completed);renderTasks()};$('task-list').append(button)
  }
  button.setAttribute('aria-pressed',String(completed[i]));button.firstElementChild.innerHTML=completed[i]?'<i>'+icon('check')+'</i>':''
 })
}
renderTasks();
const defaults=[{sender:'Inés',time:'18:15',body:'He dejado la merienda en la cocina. ¡Hay bizcocho!'},{sender:'Leo',time:'16:48',body:'Hoy elijo yo la peli. ¿Os apetece una de aventuras?'}];
const savedMessages=read('messages',defaults);
const messages=Array.isArray(savedMessages)?savedMessages.filter(m=>m&&Object.hasOwn(people,m.sender)&&typeof m.body==='string'&&typeof m.time==='string'):defaults;
function renderMessages(){
 $('message-list').replaceChildren(...messages.map(m=>{
  const article=document.createElement('article');article.className='message';
  article.innerHTML=portrait(m.sender)+'<div><div class="byline"><strong></strong><time></time></div><p></p></div>';
  article.querySelector('strong').textContent=m.sender;article.querySelector('time').textContent=m.time;article.querySelector('p').textContent=m.body;return article
 }))
}
renderMessages();
$('compose').onclick=()=>{$('composer').showModal();$('body').focus()};
$('cancel').onclick=()=>$('composer').close();
$('body').oninput=()=>$('body').setCustomValidity('');
$('message-form').onsubmit=e=>{
 e.preventDefault();const body=$('body').value.trim();
 if(!body){$('body').setCustomValidity('Escribe un mensaje.');$('body').reportValidity();return}
 messages.unshift({sender:$('sender').value,body,time:hhmm.format(now())});save('messages',messages);renderMessages();
 $('message-list').scrollTop=0;$('message-form').reset();$('composer').close()
};
if(!document.fullscreenEnabled)$('fullscreen').hidden=true;
$('fullscreen').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('fullscreen').title='Pantalla completa no disponible'}
};
document.addEventListener('fullscreenchange',()=>{
 const active=!!document.fullscreenElement, label=(active?'Salir de':'Activar')+' pantalla completa';$('fullscreen').innerHTML=icon(active?'collapse':'expand');$('fullscreen').setAttribute('aria-label',label);$('fullscreen').title=label
});
// A directional remote moves between the nearest controls in the chosen direction.
document.addEventListener('keydown',event=>{
 const vector={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
 if(!vector||$('composer').open)return;
 const buttons=[...document.querySelectorAll('button:not(:disabled)')].filter(b=>b.getClientRects().length);
 const current=document.activeElement;
 if(!buttons.includes(current)){buttons[0]?.focus();event.preventDefault();return}
 const center=el=>{const r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]};
 const [cx,cy]=center(current),[vx,vy]=vector;
 const targets=buttons.map(el=>{const [x,y]=center(el),dx=x-cx,dy=y-cy;return {el,along:dx*vx+dy*vy,across:Math.abs(dx*vy-dy*vx)}}).filter(t=>t.along>1&&t.across<t.along*2).sort((a,b)=>(a.along+3*a.across)-(b.along+3*b.across));
 if(targets.length){targets[0].el.focus();event.preventDefault()}
});
