'use strict'
const $=q=>document.querySelector(q)
const $$=q=>Array.from(document.querySelectorAll(q))
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const today=()=>keyOf(new Date())
const keyOf=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')
const pad=n=>String(n).padStart(2,'0')
const dateOf=key=>new Date(key+'T12:00:00')
function shift(key,n){let d=dateOf(key);d.setDate(d.getDate()+n);return keyOf(d)}
function nice(key,fmt={weekday:'long',day:'numeric',month:'long'}){let txt=dateOf(key).toLocaleDateString('es-ES',fmt);return txt.charAt(0).toUpperCase()+txt.slice(1)}
const choices=[['plant','Regar las plantas'],['dog','Pasear a Coco'],['plate','Poner la mesa'],['bear','Recoger los juguetes'],['book','Leer juntos'],['basket','Hacer la compra'],['ball','Ordenar el salón'],['heart','Ayudar en la cocina']]
const rewards=[
['movie','Cine en el sofá','Haced palomitas y convertid el salón en un cine. La persona más joven elige la película.'],
['moon','Noche de linternas','Apagad las luces y montad un teatro de sombras. Por turnos, inventad un animal y adivinad cuál es.'],
['basket','Pícnic en casa','Extended una manta en el suelo. Cada persona trae algo para compartir y cuenta lo mejor de su día.'],
['paint','Dibujo a cuatro manos','Doblad un papel en cuatro. Cada persona dibuja una parte del monstruo sin ver la anterior. ¡Desplegadlo juntos!'],
['heart','Baile en familia','Cada persona elige una canción y se inventa un paso. Los demás tienen que seguirlo.'],
['book','Un cuento loco','Empezad con «En una isla diminuta…». Por turnos, añadid una frase hasta que todos hayáis participado dos veces.']]
const STORE='islita-v1'
let data, offline=false, base=today(),selected=base,view='Hoy', frame=false
try{data=JSON.parse(localStorage.getItem(STORE))}catch{offline=true}
if(!data){
 data={anchor:base,names:['Luna','Nico','Dani','Alba'],days:{},memories:{}}
 ;[[1,2,'Coco se quedó dormido en mitad del pícnic.'],[3,3,'Nuestro monstruo tenía aletas y botas de agua.'],[4,1,'¡Las sombras de Nico parecían dragones!']].forEach(([n,r,text])=>data.memories[shift(base,-n)]={r,text})
 data.days[base]=initial(0)
 data.days[base].tasks[3].done=true
 save()
}
function save(){
 try{localStorage.setItem(STORE,JSON.stringify(data))}
 catch{offline=true;document.body.classList.add('temporary')}
}
// La fecha de primera apertura fija los turnos para las fechas futuras.
function initial(n){
 return {tasks:choices.slice(0,4).map(([icon,title],i)=>({icon,title,who:(i+n)%4,done:false})),reward:n%rewards.length}
}
function day(k=selected){
 if(!data.days[k]){data.days[k]=initial(Math.abs(Math.round((dateOf(k)-dateOf(data.anchor||base))/86400000)));save()}
 return data.days[k]
}
const amount=tasks=>tasks.filter(t=>t.done).length
const all=tasks=>tasks.length>0&&tasks.every(t=>t.done)
const person=i=>face(i)+esc(data.names[i])
const attr=(action,id='')=>`data-act="${action}" data-id="${id}"`
const circle=(action,label,icon,id='',more='')=>`<button ${attr(action,id)} class="round ${more}" aria-label="${label}" title="${label}">${ico(icon)}</button>`
const tabs={Hoy:'home',Semana:'calendar',Diario:'book'}
$('#water').innerHTML=ocean()
$('.brand').innerHTML=logo+'Islita'
const landscapeArt=landscape()
function updateClock(){let d=new Date();$$('time').forEach(t=>t.textContent=pad(d.getHours())+':'+pad(d.getMinutes()))}
// Las tres vistas comparten los datos de la misma fecha local.
function render(){
 $('nav').innerHTML=Object.entries(tabs).map(([key,icon])=>`<button ${attr('nav',key)} ${view===key?'aria-current="page"':''}>${ico(icon)}${key}</button>`).join('')
 $('#tools').innerHTML=circle('frame','Modo marco','frame')+circle('expand',document.fullscreenElement?'Salir de pantalla completa':'Pantalla completa',document.fullscreenElement?'shrink':'expand')
 $('#main').innerHTML=view==='Hoy'?home():view==='Semana'?week():diary()
 updateClock()
}
function home(){
 return `<section class="board"><div class="date">${sunny}${nice(base)}</div><div class="heading"><h1>Misiones de hoy</h1>${circle('new','Añadir misión','plus','','add')}</div>${list()}${treasure()}</section>${map()}`
}
function taskAction(t,i){
 if(selected!==base)return `<button class="tick future" ${attr('edit',i)} aria-label="Editar ${esc(t.title)}">${ico('edit')}</button>`
 return `<button class="tick" ${attr('tick',i)} aria-label="${t.done?'Desmarcar':'Completar'} ${esc(t.title)}" aria-pressed="${t.done}"><span>${ico('check')}</span></button>`
}
function list(){
 return `<div class="tasks">${day().tasks.map((t,i)=>`<div class="task ${t.done?'done':''}" data-who="${t.who}"><button class="task-info" ${attr('detail',i)}>${pic(t.icon)}<span><span class="task-title">${esc(t.title)}</span><span class="person">${person(t.who)}</span></span></button>${taskAction(t,i)}</div>`).join('')||'<button class="empty" data-act="new">+ Añadir la primera misión</button>'}</div>`
}
function meter(tasks){return '<span class="meter">'+tasks.map((t,i)=>`<i class="${i<amount(tasks)?'full':''}"></i>`).join('')+'</span>'}
function treasure(){
 let {tasks}=day(),earned=all(tasks),mem=data.memories[selected]
 return `<button class="treasure" ${attr('treasure')}>${pic(mem?rewards[mem.r][0]:'chest')}<span><span class="row"><span>${mem?'Recuerdo guardado':earned?'¡Abrir el tesoro!':'Tesoro del día'}</span><span class="count">${amount(tasks)} / ${tasks.length}</span></span>${meter(tasks)}</span>${ico('right')}</button>`
}
function map(){
 return `<div class="map">${landscapeArt}${gulls}${fauna()}${[[19.9,54],[47.4,34.8],[81,49],[55.7,77]].map(([x,y],i)=>{
 const mine=day().tasks.filter(t=>t.who===i)
 return `<button ${attr('person',i)} aria-label="Misiones de ${esc(data.names[i])}" style="left:${x}%;top:${y}%" class="pin"><span class="pinbody">${face(i)}${all(mine)?'<span class="check">'+ico('check')+'</span>':''}</span></button>`}).join('')}</div>`
}
function week(){
 return `<section class="week spread">
 <div class="days"><div class="date">${sunny}Próximos 7 días</div>
 <h1>Semana</h1>
 ${Array.from({length:7},(_,i)=>{
 const k=shift(base,i),ts=day(k).tasks
 return `<button ${attr('select',k)} aria-pressed="${selected===k}"><span>${i?nice(k,{weekday:'long'}):'Hoy'}</span><span>${nice(k,{day:'numeric',month:'short'})}</span><span class="mini">${ts.length} ${ts.length===1?'misión':'misiones'}</span>${ico('right')}</button>`
 }).join('')}</div>
 <div class="plan"><div class="heading"><h2>${nice(selected,{day:'numeric',month:'long'})}</h2>${circle('new','Añadir misión','plus','','add')}</div>
 ${list()}${selected===base?treasure():'<p class="hint">Puedes cambiar el reparto. Las misiones se podrán completar ese día.</p>'}</div>
 </section>`
}
function diary(){
 return `<section class="diary spread"><div class="date">${ico('book')}Nuestros recuerdos</div><h1>Diario de la isla</h1>
 <div class="album">${Object.keys(data.memories).sort().reverse().map(k=>{
 const m=data.memories[k], [icon,name]=rewards[m.r]
 return `<button ${attr('memory',k)}><span class="sticker">${pic(icon)}</span><span class="stamp">${k===base?'Hoy':nice(k,{day:'numeric',month:'long'})}</span>
 <strong>${name}</strong><span class="caption">${esc(m.text)||'¡Un tesoro en familia!'}</span></button>`
 }).join('')}</div>
 <p class="hint">Completad las misiones y abrid el tesoro para añadir un recuerdo.</p></section>`
}
const dialog=$('#dialog')
let opener=null, scroll=0, turn=0, toastId, frameId, scene=0, paused=false
function popup(title,body,art='',extra=''){
 if(!dialog.open){opener=document.activeElement;scroll=$('.tasks')?.scrollTop||0}
 dialog.className=extra
 dialog.innerHTML=`${circle('close','Cerrar','close','','close')}${art?'<div class="medal">'+art+'</div>':''}<h2 id="modal-title">${title}</h2>${body}`
 if(!dialog.open)dialog.showModal()
 ;(dialog.querySelector('[data-start]')||dialog.querySelector('.primary')||dialog.querySelector('button')).focus({preventScroll:true})
 dialog.scrollTop=0
}
function hide(){
 if(!dialog.open)return
 dialog.close();dialog.replaceChildren()
 if(opener?.isConnected)opener.focus({preventScroll:true})
}
dialog.addEventListener('cancel',e=>{e.preventDefault();hide()})
dialog.addEventListener('click',e=>{
 if(e.target===dialog){
 let b=dialog.getBoundingClientRect()
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)hide()
 }
})
function mainButton(action,txt,id='',icon=''){
 return `<button class="primary" ${attr(action,id)}>${icon?ico(icon):''}${txt}</button>`
}
function secondary(action,txt,id='',icon=''){
 return `<button class="secondary" ${attr(action,id)}>${icon?ico(icon):''}${txt}</button>`
}
function toast(txt,undo=''){
 clearTimeout(toastId)
 $('#toast').innerHTML=esc(txt)+(undo!==''?`<button ${attr('undo',undo)}>Deshacer</button>`:'')
 $('#toast').classList.add('visible')
 toastId=setTimeout(clearToast,3800)
}
function clearToast(){$('#toast').classList.remove('visible');$('#toast').innerHTML=''}
function celebrate(n=50){
 $('#fest').innerHTML=Array.from({length:n},(_,i)=>`<i style="left:${(i*41)%100}%;background:${[...colors,'#18bb86','#ef6944'][i%6]};animation-delay:${i%13*.045}s;animation-duration:${1.25+i%7*.12}s"></i>`).join('')
 setTimeout(()=>$('#fest').replaceChildren(),2800)
}
function refresh(action,id=''){
 let top=dialog.open?scroll:$('.tasks')?.scrollTop||0
 hide()
 render()
 if($('.tasks'))$('.tasks').scrollTop=['select','nav'].includes(action)?0:top
 if(action){
 let target=$(`#shell button[data-act="${action}"][data-id="${id}"]`)
 target?.focus({preventScroll:true})
 if(target&&$('.tasks')?.contains(target))target.scrollIntoView({block:'nearest'})
 }
}
function toggle(i,undo=false){
 if(selected!==base){toast('Podréis completarla el día de la misión');return}
 let t=day().tasks[i]
 t.done=!t.done
 save()
 refresh('tick',i)
 if(t.done&&all(day().tasks)&&!data.memories[selected]&&!undo){reward();return}
 const complete=all(day().tasks.filter(m=>m.who===t.who))
 if(!undo)toast(complete&&view==='Hoy'?'¡Ha llegado '+visitors[t.who][0]+'! Busca su pregunta en el mar.':t.done?'¡Bien hecho, '+data.names[t.who]+'!':'Misión pendiente',i)
}
function owner(i){
 let ts=day().tasks, mine=ts.filter(t=>t.who===i)
 popup(esc(data.names[i]),`<p>${mine.length?amount(mine)+' de '+mine.length+' completadas':'Sin misiones para hoy'}</p><div class="mine">${ts.map((t,j)=>t.who===i?`<button ${attr('detail',j)}>${pic(t.icon)}<span>${esc(t.title)}</span>${ico(t.done?'check':'right')}</button>`:'').join('')}</div>
 ${mainButton('new','Añadir misión',i,'plus')}${secondary('rename','Cambiar nombre',i,'edit')}`,face(i))
}
function rename(i){
 popup('Cambiar nombre',`<form id="rename" data-id="${i}"><label>Nombre en la isla<input name="title" value="${esc(data.names[i])}" required maxlength="14" autocomplete="off"></label><p class="error" role="alert"></p><button class="primary">Guardar</button></form>`,face(i))
}
function detail(i){
 let t=day().tasks[i]
 popup(esc(t.title),`<div class="assigned">${person(t.who)}</div><p>${selected!==base?nice(selected):t.done?'Misión completada':'Pendiente para hoy'}</p>
 ${selected===base?mainButton('tick',t.done?'Volver a pendiente':'Completar misión',i,t.done?'':'check'):''}
 <div class="actions">${secondary('edit','Editar',i,'edit')}${secondary('delete','Eliminar',i,'bin')}</div>`,pic(t.icon))
}
function confirmDelete(i){
 const t=day().tasks[i]
 popup('¿Eliminar esta misión?',`<p>${esc(t.title)} · ${esc(data.names[t.who])}</p>${mainButton('detail','Conservar',i)}${secondary('remove','Eliminar misión',i,'bin')}`,pic(t.icon))
}
function editor(i,who){
 const existing=day().tasks[i]
 let t=existing||{title:'',who:who===''?0:Number(who),icon:'heart'}
 if(!existing&&day().tasks.length>=8){popup('Día completo','<p>Podéis tener hasta ocho misiones al día. Edita una de ellas o elige otro día de la semana.</p>'+mainButton('close','Entendido'),pic('chest'));return}
 popup(existing?'Editar misión':'Nueva misión',`
 <p>${nice(selected)}</p>
 <form id="editor" data-id="${i}">
 <label>Misión<input name="title" maxlength="36" placeholder="Elige abajo o escribe una misión" autocomplete="off" required value="${esc(t.title)}"></label>
 <div class="options art-options">${choices.map(([k,label])=>`<button type="button" aria-label="${label}" title="${label}" ${attr('art',k)} aria-pressed="${k===t.icon}">${pic(k)}</button>`).join('')}</div>
 <div class="label">¿Quién se encarga?</div>
 <div class="options people">${data.names.map((name,j)=>`<button type="button" ${attr('choose',j)} aria-pressed="${j===t.who}">${person(j)}</button>`).join('')}</div>
 <p class="error" role="alert"></p>
 <button class="primary">${existing?'Guardar cambios':'Añadir misión'}</button>
 </form>`,'','wide')
 const input=dialog.querySelector('input')
 input.addEventListener('input',()=>{input.dataset.custom='yes'})
 if(!existing)dialog.querySelector('[data-act=art]').focus()
}
function reward(){
 if(data.memories[base]){memory(base);return}
 let tasks=day().tasks
 if(!all(tasks)){
 let left=tasks.length-amount(tasks)
 popup('Tesoro del día',`${meter(tasks)}<p>${tasks.length?(left===1?'¡Solo falta una misión!':'Quedan '+left+' misiones.'):'Añade una misión para empezar.'} Completadlas todas para descubrir un plan sorpresa en familia.</p><div class="day-note">Cada persona que termina atrae un visitante al mar. Tocadlo para descubrir su pregunta.</div>${mainButton('close','¡Vamos allá!')}`,pic('chest'))
 }else{
 popup('¡Tesoro desbloqueado!',`<p>¡Todas las misiones hechas! Descubrid vuestro plan de hoy.</p>${mainButton('open','Abrir el cofre')}${secondary('close','Más tarde')}`,pic('chest'),'win')
 }
}
function reveal(){
 const [icon,name,desc]=rewards[day().reward]
 popup(name,`<p>${desc}</p>${mainButton('note','Guardar en el diario','','book')}${secondary('reroll','Otro plan','','shuffle')}`,pic(icon),'win')
}
function note(){
 const [icon,name]=rewards[day().reward]
 popup(name,`<form id="note"><label>¿Qué queremos recordar?<textarea name="note" rows="3" maxlength="140" placeholder="Una frase para el diario (opcional)"></textarea></label><p>Se guardará un recuerdo para hoy.</p><button class="primary">Guardar recuerdo</button></form>`,pic(icon))
}
function memory(k){
 const m=data.memories[k], [icon,name,desc]=rewards[m.r]
 popup(name,`<p class="stamp">${nice(k,{day:'numeric',month:'long',year:'numeric'})}</p>${m.text?'<blockquote>«'+esc(m.text)+'»</blockquote>':''}<p>${desc}</p>${mainButton('nav','Ver diario','Diario','book')}`,pic(icon))
}
dialog.addEventListener('submit',e=>{
 e.preventDefault()
 let form=e.target,i=Number(form.dataset.id),title=form.elements.title?.value.trim()
 if(title===''){form.querySelector('.error').textContent='Escribe un nombre antes de guardar.';form.elements.title.focus();return}
 if(form.id==='rename'){
 if(data.names.some((name,j)=>i!==j&&name.toLowerCase()===title.toLowerCase())){form.querySelector('.error').textContent='Ese nombre ya está en la isla.';return}
 data.names[i]=title;save();refresh('person',i);toast('Nombre actualizado')
 }else if(form.id==='editor'){
 let who=Number(form.querySelector('.people [aria-pressed=true]').dataset.id)
 let icon=form.querySelector('.art-options [aria-pressed=true]').dataset.id
 let ts=day().tasks
 if(ts.some((t,j)=>i!==j&&t.who===who&&t.title.toLowerCase()===title.toLowerCase())){form.querySelector('.error').textContent='Esta persona ya tiene esa misión.';return}
 let add=i<0
 if(add)i=ts.length
 ts[i]={title,who,icon,done:ts[i]?.done||false}
 save();refresh('detail',i);toast(add?'Misión añadida':'Misión actualizada')
 }else if(form.id==='note'&&all(day().tasks)){
 data.memories[base]={r:day().reward,text:form.elements.note.value.trim()}
 save();view='Diario';refresh('memory',base);celebrate();toast('¡Recuerdo guardado!')
 }
})
function visit(i,q=1){
 const v=visitors[i]
 popup(v[0]+' pregunta…',`<blockquote>${v[q]}</blockquote><p>Que empiece ${esc(data.names[i])} y siga el resto de la familia.</p>${mainButton('question','Otra pregunta',i+'-'+(q%3+1),'shuffle')}${secondary('close','Volver a la isla')}`,creature(i))
}
function handle(action,id){
 let i=Number(id)
 clearToast()
 switch(action){
 case 'nav':view=id;selected=base;refresh('nav',view);break
 case 'select':selected=id;refresh('select',id);break
 case 'person':owner(i);break
 case 'visitor':visit(i);break
 case 'question':visit(...id.split('-').map(Number));break
 case 'rename':rename(i);break
 case 'tick':toggle(i);break
 case 'undo':toggle(i,true);break
 case 'detail':detail(i);break
 case 'new':editor(-1,id);break
 case 'edit':editor(i);break
 case 'delete':confirmDelete(i);break
 case 'remove':day().tasks.splice(i,1);save();refresh('new');toast('Misión eliminada');break
 case 'art':
 case 'choose':{
 const input=dialog.querySelector('input')
 if(action==='art'&&(!input.value||(!input.dataset.custom&&choices.some(c=>c[1]===input.value)))){
 input.value=choices.find(c=>c[0]===id)[1];delete input.dataset.custom
 }
 $$('#editor [data-act='+action+']').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===id)))
 break
 }
 case 'treasure':reward();break
 case 'open':reveal();celebrate();break
 case 'reroll':day().reward=(day().reward+1)%rewards.length;save();reveal();break
 case 'note':note();break
 case 'memory':memory(id);break
 case 'close':hide();break
 case 'expand':fullscreen();break
 case 'frame':startFrame();break
 case 'leave':stopFrame();break
 case 'pause':paused=!paused;showFrame();break
 case 'next':scene++;showFrame();break
 case 'prev':scene--;showFrame();break
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]')
 if(b)handle(b.dataset.act,b.dataset.id||'')
})
function fullscreen(){
 const warn=()=>toast('Pantalla completa no disponible en este navegador')
 try{
 if(document.fullscreenElement)document.exitFullscreen().catch(warn)
 else document.documentElement.requestFullscreen().catch(warn)
 }catch{warn()}
}
document.addEventListener('fullscreenchange',()=>{
 let b=$('[data-act=expand]')
 if(b){
 const label=document.fullscreenElement?'Salir de pantalla completa':'Pantalla completa'
 b.title=label;b.setAttribute('aria-label',label)
 b.innerHTML=ico(document.fullscreenElement?'shrink':'expand')
 }
})
function startFrame(){
 selected=base;frame=true;scene=0;turn=0;paused=false
 $('#shell').classList.add('ambient')
 $('#main').innerHTML='<section id="story"></section>'+map()
 showFrame()
}
// Los visitantes también proponen conversaciones sin tocar la pantalla.
function showFrame(){
 clearTimeout(frameId)
 const ts=day().tasks,story=ts.filter(t=>!t.done)
 story.push(null)
 const m=data.memories[base]
 if(all(ts)){
 let [icon,title]=rewards[m?m.r:day().reward]
 story.unshift({icon:m?icon:'chest',title:m?title:'¡Tesoro listo!',who:null})
 }
 const present=visitors.map((_,j)=>j).filter(j=>all(ts.filter(t=>t.who===j)))
 if(present.length){
 if(scene>=story.length+1)turn=(turn+1)%present.length
 if(scene<0)turn=(turn+present.length-1)%present.length
 const j=present[turn%present.length]
 story.push({question:visitors[j][1+dateOf(base).getDate()%3],who:j})
 }
 scene=(scene+story.length)%story.length
 const t=story[scene]
 const question=t?.question?`<div class="conversation">${creature(t.who)}<h2>${t.question}</h2><p>Empieza ${esc(data.names[t.who])}</p></div>`:''
 $$('.visitor').forEach(b=>b.disabled=true)
 const prev=document.activeElement?.dataset?.act
 $('#story').innerHTML=`<div class="date">${sunny}${nice(base)}</div><time></time>
 <div class="slide">${question?question:t?`${pic(t.icon)}<h2>${esc(t.title)}</h2><div class="assigned">${t.who===null?(m?'Recuerdo de hoy':'¡Todas las misiones hechas!'):person(t.who)}</div>`:`${pic('chest')}<h2>${amount(ts)} de ${ts.length} misiones</h2>${meter(ts)}`}</div>
 <div class="actions">${circle('prev','Anterior','left')}<button data-act="pause" class="secondary">${paused?'Continuar':'Pausa'}</button>${circle('next','Siguiente','right')}<button class="secondary" data-act="leave">${ico('close')}Salir</button></div>`
 updateClock()
 $$('.pin').forEach((b,j)=>{b.classList.toggle('lit',t?.who===j);b.disabled=true})
 if(['prev','pause','next','leave'].includes(prev))$(`#story [data-act="${prev}"]`).focus({preventScroll:true})
 if(!paused)frameId=setTimeout(()=>{scene++;showFrame()},9000)
}
function stopFrame(){
 clearTimeout(frameId);frame=false;view='Hoy'
 $('#shell').classList.remove('ambient')
 refresh('frame')
}
function highlight(who=null){
 $$('.pin').forEach(b=>b.classList.toggle('lit',b.dataset.id===who))
}
for(const type of ['pointerover','focusin']){
 document.addEventListener(type,e=>{
 if(!frame)highlight(e.target.closest('.task')?.dataset.who)
 })
}
function move(key){
 const root=dialog.open?dialog:$('#shell')
 const buttons=Array.from(root.querySelectorAll('button:not(:disabled),input,textarea')).filter(b=>b.offsetWidth)
 const current=document.activeElement
 if(!buttons.includes(current)){
 (root.querySelector('.task-info')||root.querySelector('[aria-current]')||buttons[0])?.focus()
 return
 }
 const a=current.getBoundingClientRect(),horizontal=key==='ArrowLeft'||key==='ArrowRight',sign=['ArrowDown','ArrowRight'].includes(key)?1:-1
 // Se conservan las columnas de la lista aunque haya que desplazarla.
 const task=current.closest('.task')
 if(task&&!horizontal&&getComputedStyle(task.parentNode).gridTemplateColumns.split(' ').length===1){
 const sibling=sign===1?task.nextElementSibling:task.previousElementSibling
 if(sibling){
 const target=sibling.querySelector(current.classList.contains('tick')?'.tick':'.task-info')
 target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'});return
 }
 }
 let best,score=Infinity
 for(const b of buttons){
 if(b===current)continue
 let rect=b.getBoundingClientRect()
 let dx=rect.x-a.x+(rect.width-a.width)/2,dy=rect.y-a.y+(rect.height-a.height)/2
 let along=(horizontal?dx:dy)*sign,off=Math.abs(horizontal?dy:dx)
 if(along<3)continue
 if(horizontal&&current.matches('.board .tick')&&sign===1&&!matchMedia('(max-aspect-ratio:1/1)').matches&&!b.closest('.map'))continue
 let gap=Math.max(0,off-(horizontal?(a.height+rect.height):(a.width+rect.width))/2)
 let dist=along+off*.65+gap*2.7
 if(dist<score){score=dist;best=b}
 }
 if(best){
 best.focus({preventScroll:true})
 best.scrollIntoView({block:'nearest',inline:'nearest'})
 }
}
document.addEventListener('keydown',e=>{
 const k=e.key,back=['Escape','BrowserBack','GoBack'].includes(k)||[461,10009].includes(e.keyCode)
 if(back){
 if(dialog.open){e.preventDefault();hide()}
 else if(frame){e.preventDefault();stopFrame()}
 else if(view!=='Hoy'){e.preventDefault();handle('nav','Hoy')}
 return
 }
 if(e.target.matches('input,textarea')&&!['ArrowUp','ArrowDown'].includes(k))return
 if(frame&&k==='Enter'&&!e.target.closest('button')){e.preventDefault();stopFrame();return}
 if(k.startsWith('Arrow')){
 e.preventDefault();move(k)
 }else if(k==='Enter'&&e.target===document.body){
 e.preventDefault();move('ArrowDown')
 }else if(!dialog.open&&!frame&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
 if(k==='m'||k==='M')startFrame()
 if(k==='f'||k==='F')fullscreen()
 }
})
function checkDate(){
 if(base!==today()){
 base=today();selected=base;hide();clearToast()
 if(frame)startFrame()
 else render()
 }
 updateClock()
}
setInterval(checkDate,5000)
document.addEventListener('visibilitychange',checkDate)
window.addEventListener('storage',e=>{
 if(e.key===STORE&&e.newValue){
 data=JSON.parse(e.newValue)
 if(frame)startFrame()
 else{clearToast();hide();render()}
 }
})
render()
if(offline)toast('No se pudo guardar. Los cambios durarán esta sesión.')
if(location.hash==='#marco')startFrame()
