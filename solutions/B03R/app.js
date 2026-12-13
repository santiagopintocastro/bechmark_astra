'use strict';
const $ = id => document.getElementById(id);
const paths = {
    frame: 'M3 5h18v14H3z M7 9h10v6H7z', full: 'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5',
    plus: 'M12 5v14M5 12h14', spark: 'M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z',
    left: 'M14 6l-6 6 6 6', right: 'M10 6l6 6-6 6', down: 'M6 9l6 6 6-6', arrow: 'M5 12h14m-6-6 6 6-6 6',
    external: 'M6 17 18 5M7 5h11v11', filter: 'M3 7h8m4 0h6M3 17h3m4 0h11 M11 4v6M7 14v6',
    clock: 'M12 3a9 9 0 1 0 .01 0zM12 7v5l3 2', user: 'M12 4a3.6 3.6 0 1 0 .01 0zM5 20v-1a7 7 0 0 1 14 0v1',
    home: 'M2.5 11 12 3l9.5 8M5.5 9v12h13V9M10 21v-7h4v7', x: 'M6 6l12 12M18 6 6 18', check: 'M4 13l5 5L20 6',
    pause: 'M8 5v14M16 5v14', play: 'M7 4l12 8-12 8z', back: 'M10 5l-7 7 7 7M3 12h17',
    calendar: 'M3.5 6h17v15h-17zM7 3v6m10-6v6M4 11h16', hand: 'M3 14h4l4 2h3q2 0 2-2l4-3q3-1 2 2l-5 6H9l-6-2M9 10l3-4q2-1 3 1l-2 4'
};
const icon = name => '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="' + paths[name] + '"/></svg>';
document.querySelectorAll('[data-icon]').forEach(n => n.outerHTML = icon(n.dataset.icon));
const esc = value => String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const members = { Vera: '#edbe9a', Leo: '#cedbb0', Inés: '#d8c8dd', Nico: '#b3d2d3' };
const types = { pet: ['Mascotas', '#e1e9be'], garden: ['Plantas', '#dce5cd'], bread: ['Despensa', '#f2d8be'], film: ['Plan juntos', '#d5e2e5'], other: ['De casa', '#e8e2c9'] };
const states = { open: 'Por hacer', doing: 'En marcha', done: 'Hecho' };
const KEY = 'relevo.casa-oliva.v1';
function day(offset = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
}
function seeds() {
    return [
        { id: 'nube', title: 'Un paseo con Nube', desc: 'Una vuelta por el parque antes de cenar. La correa está en la entrada.', type: 'pet', date: day(), time: '18:30', author: 'Vera', state: 'open', owner: '' },
        { id: 'regar', title: 'Regar la monstera', desc: 'Comprueba la tierra de la maceta del salón. Si está seca, le toca un poco de agua.', type: 'garden', date: day(), time: '', author: 'Nico', state: 'open', owner: '' },
        { id: 'pan', title: 'Pasar por la panadería', desc: 'Traer una hogaza para el desayuno de mañana. La bolsa de tela está junto a las llaves.', type: 'bread', date: day(), time: '19:00', author: 'Inés', state: 'doing', owner: 'Leo' },
        { id: 'peli', title: 'Elegir peli para la noche', desc: 'Busca una comedia para ver juntos después de cenar y deja preparado el salón.', type: 'film', date: day(), time: '21:00', author: 'Leo', state: 'open', owner: '' }
    ];
}
function validDate(value) {
    if (typeof value !== 'string')
        return false;
    if (!value)
        return true;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value))
        return false;
    const parsed = new Date(value + 'T12:00:00Z');
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}
function valid(list) {
    return Array.isArray(list) && list.length > 0 && new Set(list.map(n => n?.id)).size === list.length && list.every(n => n && ['id', 'title', 'desc', 'type', 'date', 'time', 'author', 'state', 'owner'].every(k => typeof n[k] === 'string') && Object.hasOwn(types, n.type) && Object.hasOwn(states, n.state) && Object.hasOwn(members, n.author) && (n.state === 'open' ? n.owner === '' : Object.hasOwn(members, n.owner)) && n.title.trim() && validDate(n.date) && (!n.time || /^([01]\d|2[0-3]):[0-5]\d$/.test(n.time)));
}
let memoryOnly = false;
function load() {
    try {
        const raw = localStorage.getItem(KEY);
        if (raw) {
            const data = JSON.parse(raw);
            if (valid(data))
                return data;
        }
    }
    catch {
        memoryOnly = true;
    }
    return seeds();
}
let notes = load(), focusId = notes[0].id, currentDetail = null;
let framed = false, paused = false, rotation, noticeTimer;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
function notify(msg) {
    clearTimeout(noticeTimer);
    $('status').textContent = msg;
    noticeTimer = setTimeout(() => $('status').textContent = '', 4500);
}
function save() {
    try {
        localStorage.setItem(KEY, JSON.stringify(notes));
        memoryOnly = false;
    }
    catch {
        memoryOnly = true;
    }
}
function when(n) {
    let date = 'Sin fecha';
    if (n.date === day())
        date = 'Hoy';
    else if (n.date === day(1))
        date = 'Mañana';
    else if (n.date)
        date = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short' }).format(new Date(n.date + 'T12:00:00'));
    return date + (n.time ? ' · ' + n.time : '');
}
function tick() {
    const now = new Date();
    $('clock').textContent = now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    $('date').textContent = now.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
}
const stateTag = n => '<span class="state ' + n.state + '"><i></i>' + states[n.state] + '</span>';
function queue() {
    const active = framed ? notes.filter(n => n.state !== 'done') : notes;
    return active.length ? active : notes;
}
const current = () => { const list = queue(); return list.find(n => n.id === focusId) || list[0]; };
function action(n) { return { open: 'Me encargo', doing: 'Ver relevo', done: 'Ver recado' }[n.state]; }
function render() {
    const n = current();
    focusId = n.id;
    const poster = document.querySelector('.poster');
    poster.dataset.type = n.type;
    poster.dataset.long = String(n.title.length > 32);
    $('saveState').textContent = memoryOnly ? 'Solo en esta sesión' : 'Guardado en este dispositivo';
    if (n.id === 'nube')
        $('heroTitle').innerHTML = 'Un paseo<br><em>con Nube</em>';
    else
        $('heroTitle').textContent = n.title;
    $('heroDesc').textContent = n.desc;
    $('heroMeta').innerHTML = '<span>' + icon('clock') + esc(when(n)) + '</span><span>' + icon(n.state === 'done' ? 'check' : 'user') + esc(n.state === 'open' ? 'De ' + n.author : n.state === 'doing' ? 'Se encarga ' + n.owner : 'Hecho por ' + n.owner) + '</span>';
    $('heroAction').innerHTML = action(n) + icon('arrow');
    const list = queue();
    $('counter').textContent = String(list.indexOf(n) + 1).padStart(2, '0') + ' / ' + String(list.length).padStart(2, '0');
    const more = notes.filter(x => x.id !== n.id && ($('filter').value === 'all' || x.state === $('filter').value));
    $('count').textContent = more.length;
    $('cards').innerHTML = more.map(note => `
    <button class="note" style="--card:${types[note.type][1]}" data-id="${esc(note.id)}">
      ${stateTag(note)}
      <span class="card-mid">
        <span class="card-text">
          <span class="category">${types[note.type][0]}</span>
          <span class="note-title">${esc(note.title)}</span>
        </span>
        <canvas aria-hidden="true" class="spot" data-type="${note.type}"></canvas>
      </span>
      <span class="card-meta">${icon('clock')}${esc(when(note))}
        ${note.state === 'doing' ? ' · ' + esc(note.owner) : ''}${icon('external')}
      </span>
    </button>`).join('') || '<p class="empty">Ningún otro recado con este estado.</p>';
    draw();
}
function draw() {
    RelevoArt.render($('scene'), current().type, true);
    document.querySelectorAll('canvas.spot').forEach(c => RelevoArt.render(c, c.dataset.type));
}
function move(delta) {
    const list = queue(), i = list.findIndex(n => n.id === focusId);
    focusId = list[(i + delta + list.length) % list.length].id;
    render();
    restartRotation();
    if (!reduced) {
        for (const el of [$('scene'), $('heroTitle'), $('heroDesc')])
            el.animate?.([{ opacity: .65, transform: 'translateX(' + delta * 5 + 'px)' }, { opacity: 1, transform: 'translateX(0)' }], { duration: 180, easing: 'ease-out' });
    }
}
function closeDialog() { if ($('dialog').open)
    $('dialog').close(); }
function modal(content) {
    $('dialogBody').innerHTML = content;
    $('dialog').setAttribute('aria-labelledby', 'modalTitle');
    if (!$('dialog').open)
        $('dialog').showModal();
}
function showDetail(id) {
    const n = notes.find(x => x.id === id);
    if (!n)
        return;
    currentDetail = id;
    const actionLabel = { open: 'Me encargo', doing: 'Marcar como hecho', done: 'Volver a abrir' }[n.state];
    const owner = n.owner ? `<span>${icon('hand')}${n.state === 'done' ? 'Lo hizo' : 'Se encarga'} ${esc(n.owner)}</span>` : '';
    let extraActions = '';
    if (n.state === 'doing') {
        extraActions = `<div class="handoff-actions">
      <button class="secondary" id="transfer">Pasar el relevo</button>
      <button class="secondary" id="release">Dejar libre el recado</button>
    </div>`;
    }
    else if (n.state === 'done') {
        extraActions = '<button class="secondary" id="tomorrow">Repetir mañana</button>';
    }
    modal(`<div class="form-kicker">${types[n.type][0]}</div>
    <h2 id="modalTitle">${esc(n.title)}</h2>
    <div class="detail-state">${stateTag(n)}</div>
    <p>${esc(n.desc)}</p>
    <div class="detail-meta">
      <span>${icon('calendar')}${esc(when(n))}</span>
      <span>${icon('user')}Lo dejó ${esc(n.author)}</span>
      ${owner}
    </div>
    <button id="detailAction" class="primary">${actionLabel}${icon(n.state === 'doing' ? 'check' : 'arrow')}</button>
    ${extraActions}`);
    $('detailAction').onclick = () => {
        if (n.state === 'open')
            claim(n.id);
        else if (n.state === 'doing')
            change(n.id, 'done', n.owner, 'Recado hecho. ¡Gracias, ' + n.owner + '!');
        else
            change(n.id, 'open', '', 'El recado vuelve al tablón.');
    };
    if ($('tomorrow'))
        $('tomorrow').onclick = () => change(n.id, 'open', '', 'Recado preparado para mañana.', day(1));
    if ($('transfer'))
        $('transfer').onclick = () => claim(n.id);
    if ($('release'))
        $('release').onclick = () => change(n.id, 'open', '', 'El recado está libre de nuevo.');
}
function change(id, state, owner, message, newDate) {
    const n = notes.find(x => x.id === id);
    if (!n)
        return;
    n.state = state;
    n.owner = owner;
    if (newDate)
        n.date = newDate;
    save();
    closeDialog();
    render();
    if (id !== focusId) {
        const target = Array.from($('cards').children).find(el => el.dataset.id === id) || $('filter');
        target.focus({ preventScroll: true });
    }
    notify(message + (memoryOnly ? ' Solo en esta sesión.' : ''));
}
function claim(id) {
    const n = notes.find(x => x.id === id);
    if (!n || n.state === 'done')
        return;
    const transfer = n.state === 'doing';
    currentDetail = id;
    const choices = Object.entries(members).filter(([name]) => name !== n.owner).map(([name, color]) => `
    <label class="choice">
      <input required type="radio" name="member" value="${name}" aria-label="${name}">
      <span aria-hidden="true" class="avatar" style="background:${color}">${name[0]}</span>${name}
    </label>`).join('');
    modal(`<div class="form-kicker">${transfer ? 'Pasar el relevo' : 'Tomar el relevo'}</div>
    <h2 id="modalTitle">${transfer ? '¿Quién sigue?' : '¿Quién se encarga?'}</h2>
    <p>${esc(n.title)} · ${esc(transfer ? 'Ahora se encarga ' + n.owner : when(n))}</p>
    <form id="claimForm">
      <div class="choices" role="radiogroup" aria-label="Elige a una persona">${choices}</div>
      <button class="primary">Confirmar relevo ${icon('arrow')}</button>
    </form>`);
    $('claimForm').onsubmit = e => { e.preventDefault(); const m = new FormData(e.target).get('member'); if (Object.hasOwn(members, m))
        change(id, 'doing', m, m + ' se encarga del recado.'); };
}
function compose() {
    currentDetail = null;
    const themes = ['other', 'pet', 'garden', 'bread', 'film'].map(key => `<option value="${key}">${types[key][0]}</option>`).join('');
    const people = Object.keys(members).map(name => `<option>${name}</option>`).join('');
    modal(`<div class="form-kicker">Casa Oliva</div>
    <h2 id="modalTitle">Dejar un recado</h2>
    <form id="compose">
      <label class="field">¿Qué hay que hacer?
        <input required maxlength="56" name="title" placeholder="Ej. Recoger las fotos" autofocus>
      </label>
      <label class="field">Detalles (opcional)
        <textarea name="desc" maxlength="160" placeholder="Lo que conviene saber…"></textarea>
      </label>
      <div class="field-pair">
        <label class="field">Tema<select name="type">${themes}</select></label>
        <label class="field">De parte de<select name="author">${people}</select></label>
      </div>
      <div class="field-pair">
        <label class="field">Día (opcional)<input type="date" name="date" value="${day()}"></label>
        <label class="field">Hora (opcional)<input type="time" name="time"></label>
      </div>
      <button class="primary">Publicar en el tablón ${icon('arrow')}</button>
    </form>`);
    $('compose').onsubmit = e => {
        e.preventDefault();
        const f = e.target, data = new FormData(f), title = data.get('title').trim();
        if (!title) {
            f.elements.title.setCustomValidity('Escribe un título para el recado.');
            f.elements.title.reportValidity();
            f.elements.title.oninput = () => f.elements.title.setCustomValidity('');
            return;
        }
        const id = typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint32Array(4)), x => x.toString(16).padStart(8, '0')).join('');
        const n = { id, title, desc: data.get('desc').trim(), date: data.get('date'), time: data.get('time'), type: data.get('type'), author: data.get('author'), state: 'open', owner: '' };
        notes.unshift(n);
        focusId = n.id;
        save();
        closeDialog();
        render();
        notify(memoryOnly ? 'Recado publicado solo en esta sesión.' : 'Recado publicado en el tablón.');
    };
}
function restartRotation() {
    clearInterval(rotation);
    if (framed && !paused && !document.hidden)
        rotation = setInterval(() => move(1), 15000);
}
function toggleFrame(on) {
    framed = on;
    paused = reduced;
    document.body.classList.toggle('frame', on);
    $('frameLabel').textContent = on ? 'Ver tablón' : 'Modo marco';
    $('frame').setAttribute('aria-pressed', String(on));
    updatePause();
    restartRotation();
    render();
}
function updatePause() {
    $('pause').innerHTML = icon(paused ? 'play' : 'pause');
    $('pause').setAttribute('aria-label', paused ? 'Reanudar rotación' : 'Pausar rotación');
    $('pause').title = $('pause').getAttribute('aria-label');
}
$('frame').insertAdjacentHTML('beforebegin', '<button class="icon-btn frame-only" id="pause"></button>');
$('pause').onclick = () => { paused = !paused; updatePause(); restartRotation(); };
$('frame').onclick = () => toggleFrame(!framed);
$('new').onclick = compose;
$('prev').onclick = () => move(-1);
$('next').onclick = () => move(1);
$('filter').onchange = render;
$('heroAction').onclick = () => { const n = current(); if (n.state === 'open')
    claim(n.id);
else
    showDetail(n.id); };
$('cards').onclick = e => { const btn = e.target.closest('button[data-id]'); if (btn)
    showDetail(btn.dataset.id); };
$('close').onclick = closeDialog;
$('dialog').onclick = e => { if (e.target === $('dialog')) {
    const r = $('dialog').getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        closeDialog();
} };
$('dialog').addEventListener('close', () => currentDetail = null);
$('full').onclick = async () => {
    try {
        if (document.fullscreenElement)
            await document.exitFullscreen();
        else
            await document.documentElement.requestFullscreen();
    }
    catch {
        notify('Tu navegador no permite la pantalla completa aquí.');
    }
};
document.addEventListener('fullscreenchange', () => { const label = document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa'; $('full').title = label; $('full').setAttribute('aria-label', label); });
document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches?.('input,textarea,select'))
        return;
    const direction = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key];
    if (direction) {
        if (document.activeElement === document.body) {
            e.preventDefault();
            if (direction[0])
                move(direction[0]);
            else
                (framed ? $('frame') : direction[1] > 0 ? $('heroAction') : $('new')).focus();
            return;
        }
        const root = $('dialog').open ? $('dialog') : document;
        const origin = document.activeElement.getBoundingClientRect();
        const [dx, dy] = direction;
        let closest = null, score = Infinity;
        for (const el of root.querySelectorAll('button,select,input,textarea')) {
            const r = el.getBoundingClientRect();
            if (el === document.activeElement || !r.width || !r.height || el.disabled)
                continue;
            const x = r.x + r.width / 2 - origin.x - origin.width / 2, y = r.y + r.height / 2 - origin.y - origin.height / 2;
            const forward = x * dx + y * dy, side = Math.abs(y * dx + x * dy);
            if (forward <= 2 || side > forward * 2.5)
                continue;
            const distance = forward + side * 2;
            if (distance < score) {
                score = distance;
                closest = el;
            }
        }
        if (closest) {
            e.preventDefault();
            closest.focus();
        }
    }
    if ($('dialog').open)
        return;
    if (e.key === 'Escape' && framed)
        toggleFrame(false);
});
document.addEventListener('visibilitychange', restartRotation);
window.addEventListener('storage', e => {
    if (e.key !== KEY)
        return;
    const fresh = load();
    notes = fresh;
    if (currentDetail) {
        closeDialog();
        notify('Se ha actualizado el tablón en otra pestaña.');
    }
    render();
});
let pendingDraw;
window.addEventListener('resize', () => { cancelAnimationFrame(pendingDraw); pendingDraw = requestAnimationFrame(draw); });
tick();
let lastDay = day();
setInterval(() => { tick(); if (day() !== lastDay) {
    lastDay = day();
    render();
} }, 15000);
save();
render();
toggleFrame(innerWidth <= 900 && innerHeight <= 500 && innerWidth > innerHeight);
if (memoryOnly)
    notify('El navegador guarda los cambios solo durante esta sesión.');
