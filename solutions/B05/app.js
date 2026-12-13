'use strict';
const $ = q => document.querySelector(q);
const icon = id => '<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const prompts = [
  ['Si pudiéramos viajar mañana a cualquier lugar, ¿adónde iríamos?', '¿Qué pequeña cosa te ha hecho sonreír hoy?', '¿Qué tradición nos gustaría inventar en casa?', '¿Qué haríamos juntos con un día libre y diez euros?', '¿Qué te gustaría enseñarnos a hacer?'],
  ['Elegid un ingrediente de la mesa e inventad un plato con él.', 'Contad la historia de una comida que recordéis con cariño.', 'Buscad juntos un nombre de restaurante para vuestra cocina.', '¿Qué receta os gustaría probar juntos esta semana?'],
  ['Una persona piensa en un animal. Las demás tienen diez preguntas para adivinarlo.', 'Inventad un cuento añadiendo una frase por turno.', 'Representad oficios con gestos y tratad de adivinarlos.', 'Por turnos, decid cosas que cabrían en una maleta. Recordad toda la lista.'],
  ['Cerrad los ojos un momento. ¿Cuántos sonidos distintos escucháis?', 'Buscad un rincón cómodo y leed algo en voz alta por turnos.', 'Dibujad juntos una casa imaginaria en una hoja.', 'Mirad por la ventana. Encontrad tres detalles que nunca habíais visto.']
];
const names = ['Charlar','Comer','Jugar','Relajarse'];
const presets = [10,20,30,45];
const key = 'un-rato-v1';
const initial = () => ({plan:0,idea:0,custom:'',place:'en la cesta de la entrada',min:20,sound:true,run:null,log:[]});
let state = initial(), audio, timer;
function warn(msg){$('#warning').textContent=msg; $('#warning').hidden=false}
try{
  const data = JSON.parse(localStorage.getItem(key));
  if(data){
    if(!validState(data))throw new Error('Datos incompatibles');
    state=data;
  }
}catch{warn('No se pudieron leer los datos guardados.')}
function validState(data){
  const validMinutes=n=>Number.isInteger(n)&&n>=1&&n<=180;
  const validText=v=>typeof v==='string'&&v.length<=60;
  const validTime=t=>Number.isFinite(t)&&t>0&&t<8.64e15;
  const {min,plan,idea,place,custom,sound,run,log}=data;
  if(!validMinutes(min)||!validText(place)||!validText(custom)||typeof sound!=='boolean')return false;
  if(!Number.isInteger(plan)||!Number.isInteger(idea)||!(plan===4?custom.trim():prompts[plan]?.[idea]))return false;
  if(run && (run.done ? !(validTime(run.date)&&run.elapsed>=0&&run.elapsed<=min*60000)
    : !(run.end===null||validTime(run.end))||!Number.isFinite(run.left)||run.left<0||run.left>min*60000))return false;
  return Array.isArray(log)&&log.every(x=>validText(x.name)&&validMinutes(x.min)&&validTime(x.date)&&
    [0,1,2].includes(x.result)&&Number.isFinite(x.elapsed)&&x.elapsed>=0&&x.elapsed<=x.min*60000);
}
function save(){
  try{localStorage.setItem(key,JSON.stringify(state))}
  catch{warn('No se puede guardar en este navegador. Mantened la página abierta durante el rato.')}
}
const plan = () => names[state.plan] || state.custom;
const idea = () => state.plan===4 ? state.custom : prompts[state.plan][state.idea];
const dialog = $('dialog');
function modal(title,body){
  $('#inside').innerHTML='<h2 id="title">'+title+'</h2>'+body;
  if(!dialog.open)dialog.showModal();
  else $('#close').focus();
  dialog.scrollTop=0;
}
$('#close').onclick=()=>dialog.close();
$('#guide').onclick=()=>{modal('Cómo funciona',`
<ol><li><b>Acordad el plan.</b> Si es la primera vez, probad con 10 minutos. Participar es voluntario.</li>
<li><b>Buscad un sitio para los móviles.</b> Dejadlos juntos, fuera de la vista. Si esperáis una llamada importante, dejad el timbre activo.</li>
<li><b>Pulsad Empezar.</b> Leed la idea y apartad también esta pantalla. Usad un ordenador con sonido y mantened la pestaña abierta y el equipo despierto para oír el aviso.</li>
<li><b>Contad cómo fue.</b> Podéis pausar o terminar antes. Solo sumamos los minutos completos de los ratos que confirméis sin móvil.</li></ol>
<small>La web no bloquea ni detecta el uso de los móviles. Los planes y el historial se guardan en este navegador.</small>
<button class="secondary" id="testSound">Probar sonido</button>`);
  $('#testSound').onclick=()=>{enableAudio();chime(true)};
};
function preparePrint(){
  $('#printable').innerHTML=`<h1>Un rato sin móvil</h1>
    <p>En casa nos reservamos <b>${state.min} minutos</b> para estar juntos.</p>
    <p>Lo haremos a la hora de __________________________</p>
    <p><b>Móviles ${esc(state.place)}.</b> Si alguien espera una llamada importante, puede dejar el timbre activo.</p>
    <h2>${esc(plan())}</h2>${state.plan===4?'':'<p>'+esc(idea())+'</p>'}
    <img src="sobremesa.svg" alt="" width="420">
    <p>¿Qué nos gustaría repetir? ________________________</p>`;
}
window.addEventListener('beforeprint',preparePrint);
$('#print').onclick=()=>{preparePrint();window.print()};
function edit(title,label,value,submit,number=false){
  modal(title,`<form><label>${label}<input required autofocus ${number?'type="number" min="1" max="180" step="1"':'maxlength="60" pattern=".*\\S.*" title="Escribid al menos un carácter visible"'} value="${esc(value)}"></label><button class="primary">Guardar</button></form>`);
  $('input').select();
  $('form').onsubmit=e=>{
    e.preventDefault();
    const val=$('input').value.trim();
    if(!val || (number && (!Number.isInteger(Number(val))||Number(val)<1||Number(val)>180)))return;
    submit(number?Number(val):val);
    dialog.close();save();setup();
  };
}
function soundButton(){
  return '<button class="sound" role="switch" aria-checked="'+state.sound+'">'+icon('bell')+'Aviso al terminar</button>';
}
function enableAudio(){
  try{
    audio ??= new AudioContext();
    audio.resume().catch(audioError);
  }catch{audioError()}
}
function audioError(){warn('No se pudo activar el sonido. Consultad el reloj al terminar.')}
function chime(test=false){
  if((!state.sound&&!test)||!audio)return;
  try{
    [523,659,784,1046,784].forEach((hz,i)=>{
      const t=audio.currentTime+i*.36, osc=audio.createOscillator(), gain=audio.createGain();
      osc.frequency.value=hz;
      gain.gain.setValueAtTime(0,t);
      gain.gain.linearRampToValueAtTime(.23,t+.03);
      gain.gain.exponentialRampToValueAtTime(.0001,t+1.6);
      osc.connect(gain).connect(audio.destination);osc.start(t);osc.stop(t+1.65);
    });
  }catch{audioError()}
}
function wireSound(root){
  const button=$(root+' .sound');
  button.onclick=()=>{
    state.sound=!state.sound;
    $('#restore')?.remove();
    if(state.sound)enableAudio();
    button.setAttribute('aria-checked',state.sound); save();
  };
}
const results=['Sin móvil','A ratos','Hoy no pudo ser'];
const minutes=ms=>Math.floor(ms/60000);
function weekly(){
  const monday=new Date();
  monday.setHours(0,0,0,0);
  monday.setDate(monday.getDate()-(monday.getDay()+6)%7);
  const items=state.log.filter(x=>x.date>=+monday && x.date<=Date.now() && x.result===0);
  return items.length+' rato'+(items.length===1?'':'s')+' · '+items.reduce((sum,x)=>sum+minutes(x.elapsed),0)+' min sin móvil';
}
function setup(){
  $('#setup').hidden=false;$('#session').hidden=true;
  document.title='Un rato · Tiempo juntos sin móvil';
  [...$('#plans').children].forEach((b,i)=>{
    b.setAttribute('aria-pressed',i===state.plan);
    b.onclick=()=>{
      if(i===4)return custom();
      if(state.plan!==i){state.plan=i;state.idea=0;save();setup()}
    };
  });
  [...$('#times').children].forEach((b,i)=>{
    const other=!presets.includes(state.min);
    b.setAttribute('aria-pressed',i===4?other:presets[i]===state.min);
    if(i===4)b.innerHTML=(other?state.min+' min':'Otro')+' '+icon('pen');
    b.onclick=()=>{
      if(i===4)return edit('Otro tiempo','Minutos (de 1 a 180)',state.min,n=>state.min=n,true);
      state.min=presets[i];save();setup();
    };
  });
  $('#location span').textContent=state.place;
  $('.idea').textContent=idea();
  $('.tag').innerHTML=icon('spark')+(state.plan===4?'Vuestro plan':'Idea para este rato');
  $('#again').innerHTML=state.plan===4?icon('pen')+'Editar plan':icon('shuffle')+'Otra idea';
  $('#start span').textContent='Empezar · '+state.min+' min';
  $('#soundSlot').innerHTML=soundButton();wireSound('#setup');
  $('#week').innerHTML=icon('history')+' Esta semana <strong>'+weekly()+'</strong> <i>›</i>';
}
function custom(){edit('Otro plan','¿Qué vais a hacer juntos?',state.custom,v=>{state.plan=4;state.custom=v})}
$('#location').onclick=()=>edit('¿Dónde van los móviles?','Completad la frase «Móviles…»',state.place,v=>state.place=v);
$('#again').onclick=()=>{
  if(state.plan===4)return custom();
  state.idea=(state.idea+1)%prompts[state.plan].length;save();setup();
};
const duration=()=>state.min*60000;
const remaining=()=>state.run.end===null?state.run.left:Math.max(0,Math.min(duration(),state.run.end-Date.now()));
function digits(ms){
  const s=Math.ceil(ms/1000);
  return Math.floor(s/60).toString().padStart(2,'0')+':'+String(s%60).padStart(2,'0');
}
function restoreAudio(){
  if(!state.run||state.run.done||!state.sound||audio)return;
  enableAudio();
  $('#restore')?.remove();
}
$('#start').onclick=()=>{
  if(state.sound)enableAudio();
  state.run={end:Date.now()+duration(),left:duration()};
  save();renderRun();
};
function showSession(html){
  $('#setup').hidden=true;$('#session').hidden=false;
  $('#session').innerHTML=html;
  window.scrollTo(0,0);
  $('#session h2').tabIndex=-1;$('#session h2').focus({preventScroll:true});
}
function renderRun(){
  clearInterval(timer);
  if(state.run.done)return review();
  const paused=state.run.end===null;
  showSession(`<h2>${paused?'Rato en pausa':'Tiempo para vosotros'}</h2>
  <p>Móviles <b>${esc(state.place)}</b>. Podéis apartar esta pantalla.</p>
  <div class="clock"><div><time role="timer"></time><span>${paused?'En pausa':'de '+state.min+' min'}</span></div></div>
  <p class="idea">${esc(idea())}</p>
  <button class="primary" id="pause">${paused?'Reanudar':'Pausar'}</button>
  <button class="secondary" id="finish">Terminar antes</button><br>${soundButton()}
  ${state.sound&&!audio&&!paused?'<div id="restore"><small>Tras recargar, el navegador necesita un toque para el sonido.</small><button>Reactivar aviso</button></div>':''}`);
  wireSound('#session');
  if($('#restore'))$('#restore button').onclick=restoreAudio;
  $('#pause').onclick=()=>{
    if(tick())return;
    if(paused){
      if(state.sound)enableAudio();
      state.run.end=Date.now()+state.run.left;
    }else{
      state.run.left=remaining();state.run.end=null;
    }
    save();renderRun();
  };
  $('#finish').onclick=()=>{
    if(tick())return;
    modal('¿Terminamos aquí?',`<p>Podéis cerrar el rato con el tiempo transcurrido o descartarlo sin guardar.</p>
    <button class="primary" id="yes">Terminar y valorar</button>
    <button id="back">Volver al reloj</button> <button class="danger" id="discard">Descartar rato</button>`);
    $('#back').onclick=()=>dialog.close();
    $('#discard').onclick=()=>{dialog.close();clearInterval(timer);resetRun()};
    $('#yes').onclick=()=>{dialog.close();endRun(false)};
  };
  if(!tick()&&!paused)timer=setInterval(tick,250);
}
function tick(){
  const left=remaining();
  if(!left){endRun(true);return true}
  const text=digits(left);
  if($('time').textContent!==text){
    $('time').textContent=text;
    $('.clock').style.setProperty('--progress',left/duration()*100+'%');
    document.title=text+' · Un rato';
  }
}
function endRun(full){
  clearInterval(timer);
  if(dialog.open)dialog.close();
  const r=state.run;
  state.run={done:true,date:full?r.end||Date.now():Date.now(),elapsed:duration()-remaining()};
  save();review();if(full)chime();
}
const elapsedText=ms=>minutes(ms)?minutes(ms)+' min':Math.floor(ms/1000)+' s';
function review(){
  const r=state.run;
  document.title='Rato terminado · Un rato';
  showSession(`<h2>${r.elapsed>=duration()?'¡Tiempo cumplido!':'Rato terminado'}</h2>
  <p>${esc(plan())} · ${elapsedText(r.elapsed)} de ${state.min} min</p>
  <p><b>¿Cómo os ha ido con los móviles?</b></p>
  ${results.map((v,i)=>'<button class="choice secondary" data-result="'+i+'">'+v+'</button>').join('')}
  <small>Solo «Sin móvil» suma minutos completos al total semanal.</small>
  <button id="skip">Salir sin guardar</button>`);
  document.querySelectorAll('.choice').forEach((button,i)=>button.onclick=()=>{
    state.log.unshift({date:r.date,elapsed:r.elapsed,result:i,name:plan(),min:state.min});
    state.log=state.log.slice(0,100);
    resetRun();
    showSession(`<h2>Rato guardado</h2><p id="total">${weekly()} esta semana.</p><p>${i===0?'¿Qué os ha gustado más? Podéis repetir este plan mañana.':'Cada intento cuenta. Para la próxima, probad un rato breve y dejad los móviles en otra habitación.'}</p>
    <button class="primary" id="home">Volver al inicio</button>${i&&state.min>10?'<button class="secondary" id="short">Preparar 10 min</button>':''}`);
    $('#home').onclick=setup;
    if($('#short'))$('#short').onclick=()=>{state.min=10;save();setup()};
  });
  $('#skip').onclick=resetRun;
}
function resetRun(){state.run=null;save();setup()}
function historyView(){
  modal('Historial',`<b>Esta semana · ${weekly()}</b>
  <p>Desde el lunes, solo contamos minutos completos de ratos marcados «Sin móvil».</p>
  ${state.log.map(x=>`<div class="row"><div><b>${esc(x.name)}</b><small>${new Date(x.date).toLocaleString('es-ES',{dateStyle:'short',timeStyle:'short'})}</small></div><div style="flex:none">${elapsedText(x.elapsed)} de ${x.min} min<small>${results[x.result]}</small></div></div>`).join('') || '<p>Aún no hay ratos guardados. Tras el primero, contad cómo fue para verlo aquí.</p>'}
  <small>Últimos 100 ratos en este navegador.</small>
  ${state.log.length?'<button id="clear" class="danger">Borrar historial</button>':''}`);
  if($('#clear'))$('#clear').onclick=()=>{
    modal('¿Borrar todo el historial?','<p>Esta acción no se puede deshacer. Se mantendrá vuestro plan.</p><button id="confirm" class="danger">Sí, borrar historial</button> <button id="cancel">Cancelar</button>');
    $('#cancel').onclick=historyView;
    $('#confirm').onclick=()=>{state.log=[];save();if(!$('#setup').hidden)setup();if($('#total'))$('#total').textContent=weekly()+' esta semana.';historyView()};
  };
}
$('#past').onclick=$('#week').onclick=historyView;
if(state.run)renderRun();else setup();
window.addEventListener('focus',()=>{if(!$('#setup').hidden)$('#week strong').textContent=weekly()});
