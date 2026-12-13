const $ = selector => document.querySelector(selector);
const family = [
  ['Clara','#ffc0a5','#ffc197','#683625','#cf543d'],
  ['Dani','#9cd9ce','#eda570','#3d302b','#246556'],
  ['Lía','#d1c1fa','#ffbf89','#93442b','#7959ae'],
  ['Leo','#ffda7c','#f4ac74','#543728','#426daa']
];

function avatar(i) {
  const [name,bg,skin,hair,shirt] = family[i];
  const styles=[
    '<path d="M12 32Q8 7 31 9Q56 8 52 38L55 52H9Z"/><circle cx="23" cy="12" r="10"/>',
    '<path d="M12 34Q7 4 25 10Q51 2 52 23L50 35Z"/>',
    '<circle cx="11" cy="26" r="10"/><circle cx="53" cy="26" r="10"/><circle cx="32" cy="27" r="20"/>',
    '<path d="M12 34Q6 21 15 14L10 11L23 10L21 5Q47 5 51 18L56 17L51 34Z"/>'
  ];
  const fringe=[
    'M13 30Q11 8 32 10Q53 10 51 32Q42 29 38 18Q29 28 13 30',
    'M13 28Q10 10 29 11Q52 8 50 30L45 20Q31 25 20 19Z',
    'M13 30Q13 7 32 9Q53 10 50 30L43 25L40 19L39 26H21L20 21L18 28Z',
    'M13 30Q10 10 30 12Q50 9 51 29L39 20L40 25L24 20L26 25Z'
  ];
  return `<svg class="face" viewBox="0 0 64 64" role="img" aria-label="${name}">
    <title>${name}</title><circle cx="32" cy="32" r="32" fill="${bg}"/>
    <g fill="${hair}">${styles[i]}</g>
    <path d="M6 68Q11 49 32 49Q53 49 58 68Z" fill="${shirt}"/>
    <g fill="${skin}"><rect x="26" y="43" width="12" height="13" rx="6"/>
      <circle cx="15" cy="35" r="5"/><circle cx="49" cy="35" r="5"/>
      <rect x="15" y="13" width="34" height="38" rx="16"/></g>
    <path fill="${hair}" d="${fringe[i]}"/>
    ${i===1?'<path fill="#573627" d="M15 34Q18 41 22 42Q32 37 42 42Q48 39 49 34Q50 53 32 53Q14 53 15 34"/>':''}
    <g fill="#382524"><ellipse cx="25" cy="33" rx="1.85" ry="2.35"/><ellipse cx="39" cy="33" rx="1.85" ry="2.35"/></g>
    ${i===1?'<g fill="none" stroke="#382524" stroke-width="1.6"><circle cx="24" cy="33" r="6"/><circle cx="40" cy="33" r="6"/><path d="M30 33h4"/></g>':
    '<g fill="#ee805a"><ellipse cx="21" cy="38" rx="3" ry="1.9"/><ellipse cx="43" cy="38" rx="3" ry="1.9"/></g>'}
    <path d="M28 41q4 5 8 0" fill="none" stroke="${i===1?'#fff':'#78392c'}" stroke-linecap="round" stroke-width="2"/>
  </svg>`;
}
$('#family').innerHTML=family.map((_,i)=>avatar(i)).join('');
const start=Date.now();
function updateClock(){
  const minutes=(522+Math.floor((Date.now()-start)/60000))%1440;
  $('#clock').textContent=[Math.floor(minutes/60),minutes%60].map(v=>String(v).padStart(2,'0')).join(':');
}
updateClock();
setInterval(updateClock,10000);

const agenda = [
  [['09:00','Reunión de equipo',1],['17:00','Clase de piano',2]],
  [['11:30','Dentista',0],['18:00','Baloncesto',3],['20:30','Noche de juegos',4]],
  [['09:30','Clase de yoga',0],['16:30','Entreno de fútbol',3],['18:00','Clase de piano',2],['20:30','Cena en la terraza',4]],
  [['08:45','Excursión del cole',3],['14:00','Comida con Ana',1],['17:00','Biblioteca',2]],
  [['10:00','Taller de cerámica',0],['17:00','Piscina',3],['20:00','Pizza y peli',4]],
  [['10:30','Mercado',1],['13:00','Cumple de Alba',2],['18:00','Paseo en bici',4]],
  [['11:00','Día de playa',4],['18:30','Visita a los abuelos',4]]
];
const colors=['#ef7956','#4bad99','#ab8adb','#f5b534','#4f9fc0'];
let day=2;
function schedule(d) {
  day=(d+7)%7;
  $('#today').hidden=day===2;
  $('#week').innerHTML=agenda.map((_,i)=>`<button aria-label="${['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'][i]} ${12+i} de mayo" data-day="${i}" aria-pressed="${day===i}" ${i===2?'aria-current="date"':''}>${'LMXJVSD'[i]}<b>${12+i}</b></button>`).join('');
  $('#events').innerHTML=agenda[day].map(([time,title,id])=>`<div class="event"><time>${time}</time><i style="background:${colors[id]}"></i>${title}${id===4?'<span class="all">Todos</span>':avatar(id)}</div>`).join('');
}
$('#week').onclick=e=>{
  const button=e.target.closest('button');
  if(button) {schedule(Number(button.dataset.day));$('#week [aria-pressed=true]').focus()}
};
$('#prev').onclick=()=>schedule(day-1);
$('#next').onclick=()=>schedule(day+1);
$('#today').onclick=()=>schedule(2);
schedule(day);

function load(key,fallback) {
  try {return JSON.parse(localStorage.getItem('brisa/'+key))??fallback}
  catch {return fallback}
}
function save(key,value) {
  try {localStorage.setItem('brisa/'+key,JSON.stringify(value))} catch {}
}
const tasks=[['Regar las plantas',2],['Comprar pan',1],['Pasear a Coco',0],['Hacer la cama',3],['Sacar el reciclaje',1]];
const done=load('tasks',[false,false,false,true,true]);
function progress() {
  const total=done.filter(Boolean).length;
  $('#count').textContent=total+' de '+tasks.length;
  $('#progress').style.width=100*total/tasks.length+'%';
}
tasks.forEach(([text,id],i)=>{
  const button=document.createElement('button');
  button.className='todo';
  button.innerHTML=`<span><svg class="icon"><use href="#tick"/></svg></span>${text}${avatar(id)}`;
  button.setAttribute('aria-pressed',done[i]);
  button.onclick=()=>{
    done[i]=!done[i];
    button.setAttribute('aria-pressed',done[i]);
    save('tasks',done);
    progress();
  };
  $('#list').append(button);
});
progress();

const notes=load('messages',[
  [0,'08:15','¡Que tengáis un día bonito! Os quiero.'],
  [1,'07:50','Hoy recojo yo a los peques del cole.']
]);
const doodles=[
 '<path d="M22 37C18 28 0 20 5 10Q12 1 21 19C26-4 44 2 39 15Q36 24 22 37Z" stroke="#eb6948" transform="rotate(12 22 21)"/>',
 '<path d="M2 14L40 4L29 37L18 24L13 31L12 21Z M12 21L40 4L18 24" stroke="#906fc2"/>'
];
function showNotes(){
  const container=$('#notes');
  container.replaceChildren();
  notes.forEach(([id,time,text],i)=>{
    const note=document.createElement('article');
    note.className='note';
    note.innerHTML=`<div class="by">${avatar(id)}${family[id][0]}<time></time></div><p></p><svg viewBox="0 0 44 42" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" aria-hidden="true">${doodles[i%2]}</svg>`;
    note.querySelector('p').textContent=text;
    note.querySelector('time').textContent=time;
    container.append(note);
  });
  container.scrollTo(0,0);
  if(notes.length>2) container.setAttribute("tabindex","0");
}
showNotes();
$('#author').innerHTML=family.map(([name],i)=>`<option value="${i}">${name}</option>`).join('');
$('#new').onclick=()=>$('#compose').showModal();
$('#close').onclick=()=>$('#compose').close();
$('form').onsubmit=e=>{
  e.preventDefault();
  const message=$('textarea').value.trim();
  if(!message) return $('textarea').focus();
  notes.unshift([Number($('#author').value),$('#clock').textContent,message]);
  save('messages',notes);
  showNotes();
  $('textarea').value='';
  $('#compose').close();
};
const full=$('#full');
full.hidden=!document.fullscreenEnabled;
full.onclick=async()=>{
  try {
    if(document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { full.hidden=true }
};
document.addEventListener('fullscreenchange',()=>{
  const active=!!document.fullscreenElement;
  full.querySelector('use').setAttribute('href',active?'#shrink':'#expand');
  full.setAttribute('aria-label',active?'Salir de pantalla completa':'Pantalla completa');
});

// El mando puede enviar las mismas teclas que un teclado de escritorio.
document.addEventListener('keydown', e => {
  const directions={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowUp:[0,-1]};
  const direction=directions[e.key];
  if(!direction || $('#compose').open || e.metaKey || e.ctrlKey || e.altKey) return;
  const buttons=[...document.querySelectorAll('button:not([hidden]), #notes[tabindex]')]
    .filter(el=>el.getClientRects().length);
  const current=document.activeElement;
  if(current===$('#notes')){
    const canScroll=direction[1]>0 ? current.scrollTop+current.clientHeight<current.scrollHeight-1 : current.scrollTop>0;
    if(direction[1] && canScroll) return;
  }
  if(!buttons.includes(current)) {
    e.preventDefault();
    $('#week [aria-pressed=true]').focus();
    return;
  }
  const center=el=>{
    const r=el.getBoundingClientRect();
    return [r.left+r.width/2,r.top+r.height/2];
  };
  const [x,y]=center(current);
  const [dx,dy]=direction;
  let best,score=Infinity;
  for(const el of buttons) {
    const [u,v]=center(el);
    const along=(u-x)*dx+(v-y)*dy;
    const across=Math.abs((u-x)*dy-(v-y)*dx);
    if(along>3 && along+across*2<score) {
      score=along+across*2;
      best=el;
    }
  }
  if(best) { e.preventDefault(); best.focus() }
});
