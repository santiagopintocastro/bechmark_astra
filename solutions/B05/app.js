(() => {
  'use strict';
  const moments = {
    mesa: { label: 'En la mesa', icon: 'meal', idea: 'Mientras coméis, contad una cosa del día que los demás aún no sepan.' },
    pausa: { label: 'Una pausa', icon: 'coffee', idea: 'Preparad algo para beber y elegid juntos una canción para tararear.' },
    noche: { label: 'Al anochecer', icon: 'moon', idea: 'Antes de dormir, recordad algo de hoy que os gustaría repetir mañana.' }
  };
  const durations = [10, 20, 30, 45];
  const feelings = ['Nos costó', 'Estuvo bien', 'Repetiríamos'];
  const key = 'sobremesa.local.v1';
  const $ = id => document.getElementById(id);
  const icon = name => '<svg aria-hidden="true" class="icon"><use href="#'+name+'"/></svg>';
  const empty = () => ({moment:'mesa', minutes:20, active:null, records:[]});
  const validMoment = value => Object.hasOwn(moments, value);
  const validPlan = item => item && validMoment(item.moment) && durations.includes(item.minutes);
  const validStart = item => validPlan(item) && Number.isSafeInteger(item.start) && item.start > 0 && item.start < 8e15;
  const validEnd = item => Number.isSafeInteger(item.end) && item.end >= item.start && item.end <= item.start + item.minutes * 60000;
  const deadline = item => item.start + item.minutes * 60000;
  let state = empty();
  let persistent = true;
  let timer;
  let audioContext;
  let soundForStart = null;
  async function toggleSound(event) {
    const button = event.currentTarget;
    const start = state.active?.start;
    if (soundForStart === start) {
      soundForStart = null;
      button.setAttribute('aria-pressed','false');
      $('sound-note').hidden = true;
      return;
    }
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      audioContext ??= new Audio();
      await audioContext.resume();
      if (state.active?.start !== start || state.active.end !== null) return;
      soundForStart = start;
      button.setAttribute('aria-pressed','true');
      $('sound-note').hidden = false;
    } catch {
      button.textContent = 'Sonido no disponible';
      button.disabled = true;
    }
  }
  function chime(start) {
    if (soundForStart !== start || audioContext?.state !== 'running') return;
    soundForStart = null;
    const at = audioContext.currentTime;
    for (const [index, pitch] of [440, 554].entries()) {
      const tone = audioContext.createOscillator();
      const volume = audioContext.createGain();
      const when = at + index * 0.22;
      tone.frequency.value = pitch;
      volume.gain.setValueAtTime(0, when);
      volume.gain.linearRampToValueAtTime(0.10, when + 0.03);
      volume.gain.exponentialRampToValueAtTime(0.001, when + 0.65);
      tone.connect(volume).connect(audioContext.destination);
      tone.start(when);
      tone.stop(when + 0.68);
    }
  }
  function warning(message) {
    $('storage-note').textContent = message;
    $('storage-note').hidden = false;
  }
  function load() {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) { state = empty(); return; }
      const saved = JSON.parse(raw);
      if (!validPlan(saved) || !Array.isArray(saved.records) ||
          !saved.records.every(r => validStart(r) && validEnd(r) && (r.feeling === '' || feelings.includes(r.feeling))) ||
          (saved.active !== null && !(validStart(saved.active) && (saved.active.end === null || validEnd(saved.active))))) {
        throw new Error('Formato desconocido');
      }
      state = saved;
    } catch {
      persistent = false;
      warning('El almacenamiento local no está disponible o no se ha podido leer. Podéis usar el temporizador durante esta visita.');
    }
  }
  function save() {
    if (!persistent) return;
    try { localStorage.setItem(key, JSON.stringify(state)); }
    catch {
      persistent = false;
      warning('El navegador no ha podido guardar los cambios. Seguirán disponibles durante esta visita.');
    }
  }
  function choice(group, value, label, picture = '') {
    return '<label class="choice"><input type="radio" name="'+group+'" value="'+value+'"><span>'+picture+label+'</span></label>';
  }
  $('moments').innerHTML = Object.entries(moments).map(([id,m]) => choice('moment',id,m.label,icon(m.icon))).join('');
  $('durations').innerHTML = durations.map(n => choice('duration',n,n+' min')).join('');
  function prepare() {
    document.querySelectorAll('input[name=moment]').forEach(r => { r.checked = r.value === state.moment; });
    document.querySelectorAll('input[name=duration]').forEach(r => { r.checked = Number(r.value) === state.minutes; });
    $('summary-moment').textContent = moments[state.moment].label;
    $('summary-time').textContent = state.minutes+' min';
    $('summary-idea').textContent = moments[state.moment].idea;
  }
  $('setup').addEventListener('change', event => {
    if (event.target.name === 'moment') state.moment = event.target.value;
    if (event.target.name === 'duration') state.minutes = Number(event.target.value);
    prepare(); save();
  });
  const dateFormat = new Intl.DateTimeFormat('es-ES',{day:'numeric', month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'});
  function elapsed(item) {
    const seconds = Math.floor((item.end-item.start)/1000);
    if (seconds < 60) return seconds+' s';
    return Math.floor(seconds/60)+' min'+(seconds%60?' '+seconds%60+' s':'');
  }
  function closeAt(now) {
    const a = state.active;
    a.end = Math.min(deadline(a),Math.max(a.start,now));
    save();
  }
  function clockLabel(ms) {
    const seconds = Math.ceil(Math.max(0,ms)/1000);
    return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
  }
  function tick() {
    const a = state.active;
    if (!a || a.end !== null) return;
    const remaining = deadline(a)-Date.now();
    if (remaining <= 0) {
      if (remaining > -3000) chime(a.start);
      closeAt(deadline(a)); render(true);
      $('feedback').textContent='Ha terminado el tiempo acordado.';
    } else if ($('remaining')) {
      $('remaining').textContent=clockLabel(Math.min(a.minutes*60000,remaining));
    }
  }
  function drawSession() {
    const a = state.active, m=moments[a.moment];
    const label='<div class="overline">'+icon(m.icon)+m.label+' · '+a.minutes+' min</div>';
    if (a.end === null) {
      $('session').innerHTML=label+'<h2 tabindex="-1">Vuestro rato está en marcha</h2><span class="timer" id="remaining" role="timer" aria-label="Tiempo restante"></span><p>'+m.idea+'</p><p>Ya podéis dejar el móvil en la cesta. Podéis apagar la pantalla y volver al terminar.</p><div class="actions"><button class="secondary" id="finish">Terminar antes</button></div>';
      if (window.AudioContext || window.webkitAudioContext) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'secondary sound';
        button.textContent = 'Aviso sonoro';
        button.setAttribute('aria-pressed',String(soundForStart === a.start));
        button.onclick = toggleSound;
        $('finish').before(button);
        const note = document.createElement('p');
        note.id = 'sound-note';
        note.textContent = 'El aviso necesita volumen y que el navegador siga activo. Al bloquear la pantalla puede quedarse en silencio.';
        note.hidden = soundForStart !== a.start;
        $('session').append(note);
      }
      $('finish').onclick=() => { closeAt(Date.now()); render(true); };
      tick();
    } else {
      const full = a.end === deadline(a);
      $('session').innerHTML=label+'<h2 tabindex="-1">'+(full?'Tiempo cumplido':'Habéis terminado antes')+'</h2><p>Habéis compartido <strong>'+elapsed(a)+'</strong> de los '+a.minutes+' min acordados.</p><fieldset><legend>¿Cómo ha ido?</legend><p>Podéis elegir una impresión o guardar solo el tiempo.</p><div class="rating">'+feelings.map(f=>choice('feeling',f,f)).join('')+'</div></fieldset><div class="actions"><button class="primary" id="save-record">Guardar el rato '+icon('check')+'</button></div>';
      $('save-record').onclick=() => {
        if (!state.active) return;
        const selected=document.querySelector('input[name=feeling]:checked');
        state.records.unshift({...state.active,feeling:selected?.value || ''});
        state.active=null; save();
        location.hash='historial';
        $('feedback').textContent='Rato guardado en el historial.';
      };
    }
  }
  function drawRecords() {
    const resume=state.active?'<a class="resume" href="#inicio">Volver a vuestro rato</a>':'';
    if (!state.records.length) {
      $('records').innerHTML='<div class="empty panel">'+icon('basket')+'<h2>Aún no hay ratos guardados</h2><p>Después de vuestro primer rato, podréis guardar aquí cómo ha ido.</p><a class="secondary" href="#inicio">'+(state.active?'Ver vuestro rato':'Preparar un rato')+'</a></div>';
      return;
    }
    $('records').innerHTML=resume+state.records.map(r=>'<article class="record panel"><div><h2>'+moments[r.moment].label+'</h2><time datetime="'+new Date(r.start).toISOString()+'">'+dateFormat.format(r.start)+'</time><p>'+(r.end===deadline(r)?'Tiempo cumplido':'Fin anticipado')+(r.feeling?' · '+r.feeling:'')+'</p></div><strong>'+elapsed(r)+' / '+r.minutes+' min</strong></article>').join('');
  }
  function render(focus=false) {
    clearInterval(timer);
    const history=location.hash==='#historial';
    const a=state.active;
    if (a && a.end===null && Date.now() >= deadline(a)) closeAt(deadline(a));
    $('home').hidden=history; $('history-page').hidden=!history;
    $('nav-history').removeAttribute('aria-current'); $('nav-home').removeAttribute('aria-current');
    $(history?'nav-history':'nav-home').setAttribute('aria-current','page');
    $('setup').hidden=!!a; $('session').hidden=!a;
    document.querySelector('.hero').hidden=!!a;
    if (history) drawRecords();
    else if (a) drawSession();
    else prepare();
    if (state.active && state.active.end===null) timer=setInterval(tick,500);
    if (focus) {
      const title=history?document.querySelector('#history-page h1'):a?document.querySelector('#session h2'):$('headline');
      title.tabIndex=-1; title.focus();
    }
  }
  $('start').onclick=() => {
    if (state.active) return;
    state.active={moment:state.moment,minutes:state.minutes,start:Date.now(),end:null};
    save(); render(true);
  };
  window.addEventListener('hashchange',()=>render(true));
  document.addEventListener('visibilitychange',()=>{if (!document.hidden) tick();});
  window.addEventListener('storage',e=>{if(persistent && (e.key===key || e.key===null)){load(); render();}});
  load(); render();
})();
