'use strict';
/* Side Quests: tarefas e compras, guardadas só neste dispositivo (IndexedDB). */

// ---------- Configuração ----------
const CATS = [
  { id: 'piscina', name: 'Piscina', lists: ['tarefas', 'compras'] },
  { id: 'familia', name: 'Família', lists: ['tarefas'] },
  { id: 'pessoal', name: 'Pessoal', lists: ['tarefas'] },
];
const LIST_NAME = { tarefas: 'Tarefas', compras: 'Compras' };
// Destinos possíveis (categoria + tipo), por esta ordem na barra de adicionar.
const TARGETS = [];
CATS.forEach((c) => c.lists.forEach((l) => TARGETS.push({
  cat: c.id, list: l,
  label: c.lists.length > 1 ? `${c.name} · ${l === 'compras' ? 'Compra' : 'Tarefa'}` : c.name,
  short: l === 'compras' ? 'Compras' : c.name, // etiqueta curta da barra de adicionar
})));
const THEMES = [
  { id: 'salvia', name: 'Sálvia', desc: 'Escuro, verde sálvia · DM Sans', c: ['#16221e', '#1f2e29', '#e8efea', '#a9cdb6'] },
  { id: 'linho', name: 'Linho', desc: 'Claro, papel · títulos com serifa', c: ['#f4f1e9', '#fffdf8', '#24241f', '#2f5d47'] },
  { id: 'ardosia', name: 'Ardósia', desc: 'Azul-noite e âmbar · cantos retos', c: ['#10151e', '#18202c', '#e5e9f1', '#e8b562'] },
  { id: 'terracota', name: 'Terracota', desc: 'Claro e quente · muito redondo', c: ['#f6eee6', '#fffaf5', '#2e2019', '#b0512a'] },
];
const REPEAT = { none: 'Não repete', daily: 'Diária', weekly: 'Semanal', monthly: 'Mensal' };

// ---------- Ícones ----------
const I = {
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  chev: '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>',
  cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  repeat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11V9a3 3 0 0 1 3-3h12l-3-3M20 13v2a3 3 0 0 1-3 3H5l3 3"/></svg>',
  steps: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6h11M9 12h11M9 18h11M4 6l1 1 1.5-2M4 12l1 1 1.5-2M4 18h2"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  paste: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4M7 9l5-5 5 5M5 20h14"/></svg>',
};

// ---------- Utilidades ----------
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const clone = (o) => JSON.parse(JSON.stringify(o));
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => iso(new Date());
function addDays(s, n) { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); }
function addMonths(s, n) {
  const d = parse(s); const day = d.getDate();
  d.setDate(1); d.setMonth(d.getMonth() + n);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last)); return iso(d);
}
function nextDue(s, rep) {
  return rep === 'daily' ? addDays(s, 1) : rep === 'weekly' ? addDays(s, 7) : rep === 'monthly' ? addMonths(s, 1) : s;
}
const fmtShort = new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'short' });
const fmtWeek = new Intl.DateTimeFormat('pt-PT', { weekday: 'long' });
const fmtLong = new Intl.DateTimeFormat('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' });
function dueLabel(s) {
  const t = today();
  if (s === t) return 'Hoje';
  if (s === addDays(t, 1)) return 'Amanhã';
  if (s === addDays(t, -1)) return 'Ontem';
  if (s > t && s <= addDays(t, 6)) return fmtWeek.format(parse(s));
  return fmtShort.format(parse(s)).replace('.', '');
}
const catOf = (id) => CATS.find((c) => c.id === id);
const targetLabel = (cat, list) => (TARGETS.find((t) => t.cat === cat && t.list === list) || {}).label || '';

// ---------- Base de dados (IndexedDB) ----------
const DB = {
  db: null,
  open() {
    return new Promise((res, rej) => {
      const r = indexedDB.open('side-quests', 1);
      r.onupgradeneeded = () => {
        const d = r.result;
        if (!d.objectStoreNames.contains('items')) d.createObjectStore('items', { keyPath: 'id' });
        if (!d.objectStoreNames.contains('meta')) d.createObjectStore('meta');
      };
      r.onsuccess = () => { this.db = r.result; res(); };
      r.onerror = () => rej(r.error);
    });
  },
  run(store, mode, fn) {
    if (!this.db) return Promise.resolve();
    return new Promise((res, rej) => {
      const t = this.db.transaction(store, mode);
      const req = fn(t.objectStore(store));
      t.oncomplete = () => res(req && req.result);
      t.onerror = () => rej(t.error);
    });
  },
  all() { return this.run('items', 'readonly', (s) => s.getAll()); },
  put(...items) { return this.run('items', 'readwrite', (s) => { items.forEach((i) => s.put(i)); }); },
  del(...ids) { return this.run('items', 'readwrite', (s) => { ids.forEach((id) => s.delete(id)); }); },
  replaceAll(items) { return this.run('items', 'readwrite', (s) => { s.clear(); items.forEach((i) => s.put(i)); }); },
  getMeta(k) { return this.run('meta', 'readonly', (s) => s.get(k)); },
  setMeta(k, v) { return this.run('meta', 'readwrite', (s) => { s.put(v, k); }); },
};

// ---------- Estado ----------
let items = [];
const ui = { addCat: 'piscina', addList: 'tarefas', openDone: {} };
const byId = (id) => items.find((i) => i.id === id);

function newItem(title, cat, list, extra = {}) {
  return {
    id: uid(), title, cat, list, done: false, doneAt: null, starred: false,
    due: null, time: null, repeat: 'none', steps: [], notes: '', createdAt: Date.now(), ...extra,
  };
}
function normalize(i) {
  const cat = catOf(i.cat) ? i.cat : 'pessoal';
  const list = catOf(cat).lists.includes(i.list) ? i.list : 'tarefas';
  return {
    ...newItem(String(i.title || '').slice(0, 300), cat, list), ...i, cat, list,
    steps: Array.isArray(i.steps) ? i.steps.map((s) => ({ id: s.id || uid(), text: String(s.text || ''), done: !!s.done })) : [],
    repeat: REPEAT[i.repeat] ? i.repeat : 'none',
  };
}
async function save(...list) {
  list.forEach((it) => {
    const k = items.findIndex((x) => x.id === it.id);
    if (k >= 0) items[k] = it; else items.push(it);
  });
  render();
  try { await DB.put(...list); } catch (e) { toast('Não foi possível guardar.'); }
}
async function remove(...ids) {
  items = items.filter((i) => !ids.includes(i.id));
  render();
  try { await DB.del(...ids); } catch (e) { toast('Não foi possível apagar.'); }
}

const isToday = (i) => !i.done && (i.starred || (i.due && i.due <= today()));
function sortPending(a, b) {
  if (a.starred !== b.starred) return a.starred ? -1 : 1;
  if ((a.due || '9') !== (b.due || '9')) return (a.due || '9') < (b.due || '9') ? -1 : 1;
  if ((a.time || '99') !== (b.time || '99')) return (a.time || '99') < (b.time || '99') ? -1 : 1;
  return a.createdAt - b.createdAt;
}
function sortToday(a, b) {
  // atrasados primeiro, depois hoje, depois só com estrela
  const ka = a.due && a.due <= today() ? a.due : '9'; const kb = b.due && b.due <= today() ? b.due : '9';
  if (ka !== kb) return ka < kb ? -1 : 1;
  return sortPending(a, b);
}

// ---------- Ações ----------
function complete(id) {
  const it = byId(id); if (!it) return;
  const before = clone(it);
  const undo = () => save(before);
  if (it.done) { save({ ...it, done: false, doneAt: null }); return; }
  if (it.repeat !== 'none') {
    let d = it.due || today();
    do { d = nextDue(d, it.repeat); } while (d <= today());
    save({ ...it, due: d, steps: it.steps.map((s) => ({ ...s, done: false })) });
    toast(`Feito. Próxima vez: ${dueLabel(d).toLowerCase()}.`, undo);
  } else {
    save({ ...it, done: true, doneAt: Date.now() });
    toast(it.list === 'compras' ? 'Comprado.' : 'Concluído.', undo);
  }
}
function toggleStar(id) { const it = byId(id); if (it) save({ ...it, starred: !it.starred }); }

function addFromBar(text) {
  const t = text.trim(); if (!t) return;
  const it = newItem(t, ui.addCat, ui.addList);
  save(it);
  const r = route();
  if (r.name !== 'list' || r.cat !== ui.addCat || r.list !== ui.addList) {
    toast(`Adicionado a ${targetLabel(ui.addCat, ui.addList)}.`, () => remove(it.id));
  }
}

function clearDone(cat, list) {
  const gone = items.filter((i) => i.cat === cat && i.list === list && i.done);
  if (!gone.length) return;
  remove(...gone.map((i) => i.id));
  toast(`${gone.length} ${gone.length === 1 ? 'item limpo' : 'itens limpos'}.`, () => save(...gone));
}

function cleanLine(l) {
  return l.replace(/^\s*(?:[-*•·–—]|\[\s?[xX]?\s?\]|\d+[.)]|[☐☑✓✔])\s*/, '').trim();
}
function importText(text, cat, list) {
  const lines = text.split(/\r?\n/).map(cleanLine).filter(Boolean).map((l) => l.slice(0, 300));
  if (!lines.length) { toast('Não encontrei nenhum item.'); return 0; }
  const base = Date.now();
  const added = lines.map((l, k) => newItem(l, cat, list, { createdAt: base + k }));
  save(...added);
  toast(`${added.length} ${added.length === 1 ? 'item importado' : 'itens importados'}.`, () => remove(...added.map((i) => i.id)));
  return added.length;
}

function calendarUrl(it) {
  const d = it.due.replace(/-/g, '');
  let dates;
  if (it.time) {
    const [h, m] = it.time.split(':').map(Number);
    const s = parse(it.due); s.setHours(h, m); const e = new Date(s.getTime() + 60 * 60 * 1000);
    const f = (x) => `${iso(x).replace(/-/g, '')}T${pad(x.getHours())}${pad(x.getMinutes())}00`;
    dates = `${f(s)}/${f(e)}`;
  } else {
    dates = `${d}/${addDays(it.due, 1).replace(/-/g, '')}`;
  }
  const details = [
    it.notes,
    it.steps.length ? it.steps.map((s) => `${s.done ? '✓' : '•'} ${s.text}`).join('\n') : '',
    `Side Quests · ${targetLabel(it.cat, it.list)}`,
  ].filter(Boolean).join('\n\n');
  let url = 'https://calendar.google.com/calendar/render?action=TEMPLATE'
    + `&text=${encodeURIComponent(it.title)}&dates=${dates}&details=${encodeURIComponent(details)}`;
  try { url += `&ctz=${encodeURIComponent(Intl.DateTimeFormat().resolvedOptions().timeZone)}`; } catch (e) { /* sem fuso */ }
  const rr = { daily: 'DAILY', weekly: 'WEEKLY', monthly: 'MONTHLY' }[it.repeat];
  if (rr) url += `&recur=${encodeURIComponent('RRULE:FREQ=' + rr)}`;
  return url;
}

// ---------- Cópia de segurança ----------
async function exportBackup() {
  const data = { app: 'side-quests', version: 1, exportedAt: new Date().toISOString(), theme: currentTheme(), items };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const name = `side-quests-${today()}.json`;
  const file = new File([blob], name, { type: 'application/json' });
  // No Android, "Partilhar" permite guardar no Drive, enviar por email, etc.
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Cópia de segurança Side Quests' }); return; } catch (e) {
      if (e.name === 'AbortError') return;
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  toast('Cópia transferida para a pasta Transferências.');
}
async function restoreBackup(file) {
  let data;
  try { data = JSON.parse(await file.text()); } catch (e) { toast('Este ficheiro não é uma cópia válida.'); return; }
  const list = Array.isArray(data) ? data : data && Array.isArray(data.items) ? data.items : null;
  if (!list) { toast('Este ficheiro não é uma cópia válida.'); return; }
  const clean = list.filter((i) => i && i.id && i.title).map(normalize);
  const ok = await confirmBox(
    `Repor a cópia${data.exportedAt ? ' de ' + fmtShort.format(new Date(data.exportedAt)).replace('.', '') : ''}? `
    + `Os ${items.length} itens atuais serão substituídos por ${clean.length}.`, 'Repor');
  if (!ok) return;
  items = clean;
  await DB.replaceAll(clean);
  if (data.theme) setTheme(data.theme);
  render();
  toast('Cópia reposta.');
}

// ---------- Tema ----------
const currentTheme = () => document.documentElement.dataset.theme || 'salvia';
function setTheme(id) {
  if (!THEMES.find((t) => t.id === id)) return;
  document.documentElement.dataset.theme = id;
  try { localStorage.setItem('sq-theme', id); } catch (e) { /* ok */ }
  DB.setMeta('theme', id).catch(() => {});
  const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
  $('meta[name="theme-color"]').setAttribute('content', bg);
}

// ---------- Aviso com "Anular" ----------
let toastTimer;
function toast(msg, undo) {
  const el = $('#toast');
  el.innerHTML = `<span class="msg">${esc(msg)}</span>${undo ? '<button type="button">Anular</button>' : ''}`;
  if (undo) el.querySelector('button').onclick = () => { hideToast(); undo(); };
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, undo ? 6000 : 3000);
}
function hideToast() { $('#toast').classList.remove('show'); }

// ---------- Painéis e o botão "voltar" do Android ----------
// Cada painel aberto acrescenta um passo ao histórico: o "voltar" fecha o painel em vez de sair.
const modals = [];
let skipPop = 0;
function openModal(dlg, onClose) {
  dlg._onClose = onClose;
  modals.push(dlg);
  if (!dlg.open) dlg.showModal();
  history.pushState({ modal: modals.length }, '');
}
function closeModal(dlg) { if (dlg.open) dlg.close(); }
['sheet', 'confirm'].forEach((id) => {
  const dlg = document.getElementById(id);
  dlg.addEventListener('close', () => {
    const k = modals.indexOf(dlg);
    if (k >= 0) { modals.splice(k, 1); skipPop++; history.back(); }
    const f = dlg._onClose; dlg._onClose = null; if (f) f();
  });
  // tocar fora do painel fecha-o
  dlg.addEventListener('click', (e) => { if (e.target === dlg) closeModal(dlg); });
});
window.addEventListener('popstate', () => {
  if (skipPop) { skipPop--; return; }
  const top = modals.pop();
  if (top) top.close();
});

function confirmBox(msg, okLabel = 'Apagar', danger = false) {
  return new Promise((resolve) => {
    const dlg = $('#confirm');
    let answer = false;
    dlg.innerHTML = `<p>${esc(msg)}</p><div class="actions">
      <button type="button" class="btn ghost" data-a="no">Cancelar</button>
      <button type="button" class="btn ${danger ? 'danger' : 'primary'}" data-a="yes">${esc(okLabel)}</button></div>`;
    dlg.querySelector('[data-a="no"]').onclick = () => closeModal(dlg);
    dlg.querySelector('[data-a="yes"]').onclick = () => { answer = true; closeModal(dlg); };
    openModal(dlg, () => resolve(answer));
    dlg.querySelector('[data-a="no"]').focus();
  });
}

// ---------- Painel de edição ----------
let editingId = null;
function openEditor(id) {
  editingId = id;
  const dlg = $('#sheet');
  drawEditor();
  openModal(dlg, () => { editingId = null; });
}
function drawEditor() {
  const it = byId(editingId); const dlg = $('#sheet');
  if (!it) { closeModal(dlg); return; }
  const isShop = it.list === 'compras';
  dlg.innerHTML = `
    <div class="sheet-head"><h3>${esc(targetLabel(it.cat, it.list))}</h3>
      <button type="button" class="icon-btn star" data-a="star" aria-pressed="${it.starred}" aria-label="Urgente">${I.star}</button>
      <button type="button" class="icon-btn" data-a="close" aria-label="Fechar">${I.close}</button></div>
    <div class="sheet-body">
      <div class="field"><label for="f-title" class="sr">Título</label>
        <textarea id="f-title" class="inp title-inp" rows="1" maxlength="300">${esc(it.title)}</textarea></div>
      <div class="field"><label for="f-target">Lista</label>
        <select id="f-target" class="inp">${TARGETS.map((t) =>
          `<option value="${t.cat}|${t.list}" ${t.cat === it.cat && t.list === it.list ? 'selected' : ''}>${esc(t.label)}</option>`).join('')}</select></div>
      <div class="field"><span class="lbl">Prazo</span>
        <div class="row">
          <input id="f-due" class="inp" type="date" value="${it.due || ''}" aria-label="Data">
          <input id="f-time" class="inp" type="time" value="${it.time || ''}" aria-label="Hora (opcional)" ${it.due ? '' : 'disabled'} style="max-width:130px">
        </div>
        <div class="seg">
          <button type="button" data-due="${today()}" aria-pressed="${it.due === today()}">Hoje</button>
          <button type="button" data-due="${addDays(today(), 1)}" aria-pressed="${it.due === addDays(today(), 1)}">Amanhã</button>
          <button type="button" data-due="${addDays(today(), 7)}" aria-pressed="${it.due === addDays(today(), 7)}">Em 1 semana</button>
          ${it.due ? '<button type="button" data-due="">Sem prazo</button>' : ''}
        </div></div>
      <div class="field"><span class="lbl">Repetição</span>
        <div class="seg" id="f-repeat">${Object.entries(REPEAT).map(([k, v]) =>
          `<button type="button" data-rep="${k}" aria-pressed="${it.repeat === k}">${v}</button>`).join('')}</div>
        ${it.repeat !== 'none' ? '<p class="hint">Ao concluir, volta a aparecer na data seguinte.</p>' : ''}</div>
      ${isShop && !it.steps.length ? '' : `
      <div class="field"><span class="lbl">Passos ${it.steps.length ? `· ${it.steps.filter((s) => s.done).length}/${it.steps.length}` : ''}</span>
        <ul class="steps">${it.steps.map((s) => `
          <li class="step ${s.done ? 'done' : ''}" data-sid="${s.id}">
            <button type="button" class="check" data-a="step-check" aria-label="${s.done ? 'Desmarcar' : 'Marcar'} passo"><span class="box">${I.check}</span></button>
            <input type="text" value="${esc(s.text)}" data-a="step-text" aria-label="Passo" maxlength="200">
            <button type="button" class="icon-btn" data-a="step-del" aria-label="Remover passo">${I.close}</button>
          </li>`).join('')}</ul>
        <div class="row"><input id="f-newstep" class="inp" type="text" placeholder="Adicionar passo…" enterkeyhint="done" maxlength="200">
          <button type="button" class="icon-btn" data-a="step-add" aria-label="Adicionar passo">${I.plus}</button></div></div>`}
      <div class="field"><label for="f-notes">Notas</label>
        <textarea id="f-notes" class="inp" rows="2" placeholder="Opcional">${esc(it.notes)}</textarea></div>
      <div class="actions">
        <button type="button" class="btn primary" data-a="done">${I.check} ${it.done ? 'Reabrir' : isShop ? 'Comprado' : 'Concluir'}</button>
        ${it.due ? `<a class="btn" data-cal href="${esc(calendarUrl(it))}" target="_blank" rel="noopener">${I.cal} Pôr no calendário</a>` : ''}
        <button type="button" class="btn danger" data-a="delete">${I.trash} Apagar</button>
      </div>
    </div>`;
  autoGrow($('#f-title'));
}
function autoGrow(t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; }
function patch(changes, redraw = true) {
  const it = byId(editingId); if (!it) return;
  save({ ...it, ...changes });
  if (redraw) {
    const y = $('#sheet').scrollTop; drawEditor(); $('#sheet').scrollTop = y;
  }
}

const sheet = $('#sheet');
sheet.addEventListener('input', (e) => {
  if (e.target.id === 'f-title') autoGrow(e.target);
});
sheet.addEventListener('change', (e) => {
  const t = e.target; const it = byId(editingId); if (!it) return;
  if (t.id === 'f-title') { const v = t.value.replace(/\s+/g, ' ').trim(); if (v) patch({ title: v }, false); else t.value = it.title; }
  else if (t.id === 'f-notes') patch({ notes: t.value }, false);
  else if (t.id === 'f-target') { const [cat, list] = t.value.split('|'); patch({ cat, list }); }
  else if (t.id === 'f-due') patch(t.value ? { due: t.value } : { due: null, time: null, repeat: 'none' });
  else if (t.id === 'f-time') patch({ time: t.value || null });
  else if (t.dataset.a === 'step-text') {
    const sid = t.closest('.step').dataset.sid;
    const v = t.value.trim();
    patch({ steps: v ? it.steps.map((s) => (s.id === sid ? { ...s, text: v } : s)) : it.steps.filter((s) => s.id !== sid) }, !v);
  }
});
sheet.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.id === 'f-newstep') { e.preventDefault(); addStep(); }
  if (e.key === 'Enter' && e.target.id === 'f-title') { e.preventDefault(); e.target.blur(); }
});
function addStep() {
  const inp = $('#f-newstep'); const v = inp.value.trim(); const it = byId(editingId);
  if (!v || !it) return;
  patch({ steps: [...it.steps, { id: uid(), text: v, done: false }] });
  $('#f-newstep').focus();
}
sheet.addEventListener('click', async (e) => {
  // o link do calendário é refeito no momento do toque, com o título e as notas atuais
  const cal = e.target.closest('a[data-cal]');
  if (cal) { const f = document.activeElement; if (f && f.blur) f.blur(); const cur = byId(editingId); if (cur && cur.due) cal.href = calendarUrl(cur); return; }
  const b = e.target.closest('button'); if (!b) return;
  const it = byId(editingId); if (!it) return;
  if (b.dataset.due !== undefined) {
    const due = b.dataset.due || null;
    patch(due ? { due } : { due: null, time: null, repeat: 'none' });
    return;
  }
  if (b.dataset.rep) {
    patch({ repeat: b.dataset.rep, due: b.dataset.rep !== 'none' && !it.due ? today() : it.due });
    return;
  }
  const a = b.dataset.a;
  if (a === 'close') closeModal(sheet);
  else if (a === 'star') patch({ starred: !it.starred });
  else if (a === 'step-add') addStep();
  else if (a === 'step-check') {
    const sid = b.closest('.step').dataset.sid;
    patch({ steps: it.steps.map((s) => (s.id === sid ? { ...s, done: !s.done } : s)) });
  } else if (a === 'step-del') {
    const sid = b.closest('.step').dataset.sid;
    patch({ steps: it.steps.filter((s) => s.id !== sid) });
  } else if (a === 'done') {
    closeModal(sheet); complete(it.id);
  } else if (a === 'delete') {
    if (await confirmBox(`Apagar "${it.title}"?`, 'Apagar', true)) {
      closeModal(sheet);
      const copy = clone(it);
      remove(it.id);
      toast('Apagado.', () => save(copy));
    }
  }
});

// ---------- Painel "Colar lista" ----------
function openImport(cat, list) {
  const dlg = $('#sheet');
  editingId = null;
  dlg.innerHTML = `
    <div class="sheet-head"><h3>Importar lista</h3>
      <button type="button" class="icon-btn" data-x="close" aria-label="Fechar">${I.close}</button></div>
    <div class="sheet-body">
      <div class="field"><label for="imp-target">Para</label>
        <select id="imp-target" class="inp">${TARGETS.map((t) =>
          `<option value="${t.cat}|${t.list}" ${t.cat === cat && t.list === list ? 'selected' : ''}>${esc(t.label)}</option>`).join('')}</select></div>
      <div class="field"><label for="imp-text">Cola aqui o texto, um item por linha</label>
        <textarea id="imp-text" class="inp" rows="8" placeholder="Cloro&#10;Pastilhas de pH&#10;Rede para folhas"></textarea>
        <p class="hint">Traços, pontos e números no início das linhas são retirados.</p></div>
      <div class="actions">
        <button type="button" class="btn" data-x="paste">${I.paste} Colar</button>
        <button type="button" class="btn primary" data-x="go">Importar</button></div>
    </div>`;
  dlg.querySelector('[data-x="close"]').onclick = () => closeModal(dlg);
  const pasteBtn = dlg.querySelector('[data-x="paste"]');
  if (!(navigator.clipboard && navigator.clipboard.readText)) pasteBtn.remove();
  else pasteBtn.onclick = async () => {
    try { $('#imp-text').value = await navigator.clipboard.readText(); } catch (e) { toast('Não foi possível ler a área de transferência.'); }
  };
  dlg.querySelector('[data-x="go"]').onclick = () => {
    const [c, l] = $('#imp-target').value.split('|');
    if (importText($('#imp-text').value, c, l)) {
      closeModal(dlg);
      if (location.hash !== `#/c/${c}/${l}`) location.hash = `#/c/${c}/${l}`;
    }
  };
  openModal(dlg);
}

// ---------- Ecrãs ----------
function route() {
  const p = location.hash.replace(/^#\/?/, '').split('/');
  if (p[0] === 'c' && catOf(p[1])) {
    const c = catOf(p[1]);
    return { name: 'list', cat: c.id, list: c.lists.includes(p[2]) ? p[2] : c.lists[0] };
  }
  if (p[0] === 'definicoes') return { name: 'settings' };
  return { name: 'home' };
}

function itemRow(it, showWhere) {
  const t = today();
  const meta = [];
  if (showWhere) meta.push(`<span>${esc(targetLabel(it.cat, it.list))}</span>`);
  if (it.due) {
    const cls = !it.done && it.due < t ? 'late' : it.due === t ? 'today' : '';
    meta.push(`<span class="${cls}">${I.cal}${!it.done && it.due < t ? 'Atrasado · ' : ''}${esc(dueLabel(it.due))}${it.time ? ' · ' + it.time : ''}</span>`);
  }
  if (it.repeat !== 'none') meta.push(`<span>${I.repeat}${REPEAT[it.repeat]}</span>`);
  if (it.steps.length) meta.push(`<span>${I.steps}${it.steps.filter((s) => s.done).length}/${it.steps.length}</span>`);
  return `<li class="item ${it.list === 'compras' ? 'compra' : ''} ${it.done ? 'done' : ''}" data-id="${it.id}">
    <button type="button" class="check" data-a="check" aria-label="${it.done ? 'Reabrir' : 'Concluir'}: ${esc(it.title)}"><span class="box">${I.check}</span></button>
    <button type="button" class="item-main" data-a="open"><span class="title">${esc(it.title)}</span>${meta.length ? `<span class="meta">${meta.join('')}</span>` : ''}</button>
    <button type="button" class="star" data-a="star" aria-pressed="${it.starred}" aria-label="Urgente">${I.star}</button>
  </li>`;
}

function renderHome() {
  const todays = items.filter(isToday).sort(sortToday);
  const d = fmtLong.format(new Date());
  const tiles = TARGETS.map((t) => {
    const n = items.filter((i) => i.cat === t.cat && i.list === t.list && !i.done).length;
    const c = catOf(t.cat);
    return `<a class="tile ${n ? '' : 'zero'}" href="#/c/${t.cat}/${t.list}">
      <span class="t-name">${esc(c.name)}${c.lists.length > 1 ? `<span class="t-list">${LIST_NAME[t.list]}</span>` : ''}</span>
      <span class="t-num">${n}<small>${n === 1 ? 'pendente' : 'pendentes'}</small></span></a>`;
  }).join('');
  return `
    <header class="top"><div class="grow"><h1>Side Quests</h1><div class="sub">${esc(d.charAt(0).toUpperCase() + d.slice(1))}</div></div>
      <a class="icon-btn" href="#/definicoes" aria-label="Definições">${I.gear}</a></header>
    <h2>Hoje ${todays.length ? `<span class="count">· ${todays.length}</span>` : ''}</h2>
    ${todays.length ? `<ul class="list">${todays.map((i) => itemRow(i, true)).join('')}</ul>`
      : '<p class="empty-card">Nada urgente nem com prazo para hoje. Toca na ☆ de um item para o trazer para aqui.</p>'}
    <h2>Listas</h2>
    <nav class="grid" aria-label="Listas">${tiles}</nav>`;
}

function renderList(r) {
  const c = catOf(r.cat);
  const mine = items.filter((i) => i.cat === r.cat && i.list === r.list);
  const pending = mine.filter((i) => !i.done).sort(sortPending);
  const done = mine.filter((i) => i.done).sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0));
  const shop = r.list === 'compras';
  const key = r.cat + r.list;
  return `
    <header class="top"><a class="icon-btn" href="#/" aria-label="Voltar ao início">${I.back}</a>
      <h1>${esc(c.name)}</h1>
      <button type="button" class="icon-btn" data-a="import" aria-label="Importar lista de texto">${I.paste}</button></header>
    ${c.lists.length > 1 ? `<nav class="tabs" aria-label="Listas de ${esc(c.name)}">${c.lists.map((l) => {
      const n = items.filter((i) => i.cat === r.cat && i.list === l && !i.done).length;
      return `<a href="#/c/${r.cat}/${l}" ${l === r.list ? 'aria-current="page"' : ''}>${LIST_NAME[l]}${n ? ` · ${n}` : ''}</a>`;
    }).join('')}</nav>` : ''}
    ${pending.length ? `<ul class="list">${pending.map((i) => itemRow(i)).join('')}</ul>`
      : `<p class="empty-card">${shop ? 'Nada para comprar.' : 'Sem tarefas pendentes.'} Escreve em baixo para adicionar, ou toca em ${I.paste.replace('<svg', '<svg style="width:16px;height:16px;vertical-align:-3px"')} para colar uma lista.</p>`}
    ${done.length ? `<details class="done-sec" ${ui.openDone[key] ? 'open' : ''} data-key="${key}">
      <summary>${I.chev}${shop ? 'Comprados' : 'Concluídos'} (${done.length})
        <button type="button" class="btn small ghost" data-a="clear">${shop ? 'Limpar comprados' : 'Limpar concluídos'}</button></summary>
      <ul class="list">${done.map((i) => itemRow(i)).join('')}</ul></details>` : ''}`;
}

function renderSettings() {
  const th = currentTheme();
  return `
    <header class="top"><a class="icon-btn" href="#/" aria-label="Voltar ao início">${I.back}</a><h1>Definições</h1></header>
    <h2>Estilo</h2>
    <div class="themes">${THEMES.map((t) => `
      <button type="button" class="theme-card" data-theme-pick="${t.id}" aria-pressed="${t.id === th}">
        <span class="pv" style="background:${t.c[0]}">
          <span class="pv-card" style="background:${t.c[1]};color:${t.c[2]}"><span class="dot" style="border-color:${t.c[3]};background:${t.c[3]}"></span>Comprar cloro</span>
          <span class="pv-card" style="background:${t.c[1]};color:${t.c[2]}"><span class="dot" style="border-color:${t.c[2]}"></span><span class="bar" style="background:${t.c[2]};opacity:.35"></span></span>
        </span>
        <span class="tc-name">${t.name}</span><span class="tc-desc">${t.desc}</span>
      </button>`).join('')}</div>
    <h2>Dados</h2>
    <div class="settings-list">
      <button type="button" class="btn" data-a="import">${I.paste} Importar lista de texto</button>
      <button type="button" class="btn" data-a="export">${I.down} Exportar cópia de segurança</button>
      <button type="button" class="btn" data-a="restore">${I.up} Repor cópia de segurança</button>
    </div>
    <p class="note">Os dados ficam só neste telemóvel, sem conta nem servidor. Faz uma cópia de vez em quando: se desinstalares a app ou limpares os dados do browser, perdem-se.</p>
    <p class="note" id="storageNote"></p>`;
}

let lastRoute = '';
function render() {
  const r = route();
  const key = JSON.stringify(r);
  const view = $('#view');
  const y = window.scrollY;
  if (r.name === 'list' && key !== lastRoute) { ui.addCat = r.cat; ui.addList = r.list; }
  document.body.classList.toggle('no-addbar', r.name === 'settings');
  view.innerHTML = r.name === 'list' ? renderList(r) : r.name === 'settings' ? renderSettings() : renderHome();
  if (key !== lastRoute) { window.scrollTo(0, 0); lastRoute = key; } else window.scrollTo(0, y);
  renderAddbar();
  if (r.name === 'settings') storageNote();
}

async function storageNote() {
  const el = $('#storageNote'); if (!el || !navigator.storage || !navigator.storage.persisted) return;
  const p = await navigator.storage.persisted();
  if (el.isConnected) el.textContent = p ? 'Armazenamento protegido: o Android não apaga estes dados para libertar espaço.' : '';
}

// ---------- Barra de adicionar ----------
function renderAddbar() {
  $('#addTargets').innerHTML = TARGETS.map((t) =>
    `<button type="button" class="chip" data-cat="${t.cat}" data-list="${t.list}" aria-pressed="${t.cat === ui.addCat && t.list === ui.addList}" aria-label="${esc(t.label)}">${esc(t.short)}</button>`).join('');
  $('#addInput').placeholder = ui.addList === 'compras' ? 'Adicionar compra…' : 'Adicionar tarefa…';
  measureAddbar();
}
function measureAddbar() {
  const h = document.body.classList.contains('no-addbar') ? 0 : $('#addbar').offsetHeight;
  document.documentElement.style.setProperty('--addbar-h', h + 'px');
}
$('#addTargets').addEventListener('click', (e) => {
  const b = e.target.closest('.chip'); if (!b) return;
  ui.addCat = b.dataset.cat; ui.addList = b.dataset.list;
  renderAddbar();
  b.scrollIntoView({ inline: 'nearest', block: 'nearest' });
});
$('#addbar').addEventListener('submit', (e) => {
  e.preventDefault();
  const inp = $('#addInput');
  addFromBar(inp.value); inp.value = '';
});
$('#addbar .add-btn').innerHTML = I.plus;

// Voz (pt-PT), se o browser suportar
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SR) {
  const mic = $('#micBtn'); mic.hidden = false; mic.innerHTML = I.mic;
  let rec = null;
  mic.addEventListener('click', () => {
    if (rec) { rec.stop(); return; }
    rec = new SR();
    rec.lang = 'pt-PT'; rec.interimResults = true; rec.maxAlternatives = 1; rec.continuous = false;
    const inp = $('#addInput'); const before = inp.value;
    rec.onresult = (e) => {
      const text = Array.from(e.results).map((r) => r[0].transcript).join(' ').trim();
      inp.value = (before ? before + ' ' : '') + text.charAt(0).toUpperCase() + text.slice(1);
    };
    rec.onerror = (e) => {
      toast(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'Sem acesso ao microfone.'
        : e.error === 'no-speech' ? 'Não ouvi nada. Tenta outra vez.' : e.error === 'network' ? 'A voz precisa de Internet.' : 'A voz não funcionou.');
    };
    rec.onend = () => { rec = null; mic.classList.remove('listening'); mic.setAttribute('aria-label', 'Ditar por voz'); if (inp.value) inp.focus(); };
    try { rec.start(); mic.classList.add('listening'); mic.setAttribute('aria-label', 'Parar de ouvir'); toast('A ouvir… diz o item.'); } catch (e) { rec = null; }
  });
}

// ---------- Toques na lista ----------
$('#view').addEventListener('click', (e) => {
  const tp = e.target.closest('[data-theme-pick]');
  if (tp) { setTheme(tp.dataset.themePick); render(); return; }
  const b = e.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a; const row = b.closest('.item'); const id = row && row.dataset.id;
  if (a === 'check') {
    const it = byId(id);
    if (it && !it.done) {
      // pequeno atraso para se ver o visto antes de o item sair da lista
      row.classList.add('checking'); b.disabled = true;
      setTimeout(() => complete(id), 380);
    } else complete(id);
  } else if (a === 'star') toggleStar(id);
  else if (a === 'open') openEditor(id);
  else if (a === 'clear') { e.preventDefault(); const r = route(); clearDone(r.cat, r.list); }
  else if (a === 'import') { const r = route(); openImport(r.cat || ui.addCat, r.list || ui.addList); }
  else if (a === 'export') exportBackup();
  else if (a === 'restore') $('#restoreFile').click();
});
$('#view').addEventListener('toggle', (e) => {
  if (e.target.matches('details.done-sec')) ui.openDone[e.target.dataset.key] = e.target.open;
}, true);
$('#restoreFile').addEventListener('change', (e) => {
  const f = e.target.files[0]; e.target.value = '';
  if (f) restoreBackup(f);
});

// ---------- Arranque ----------
window.addEventListener('hashchange', render);
window.addEventListener('resize', measureAddbar);
// Muda o "Hoje" à meia-noite / quando se volta à app noutro dia.
let lastDay = today();
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && today() !== lastDay) { lastDay = today(); render(); }
});

(async function start() {
  try {
    await DB.open();
    items = ((await DB.all()) || []).map(normalize);
    const th = await DB.getMeta('theme');
    if (th && th !== currentTheme()) setTheme(th);
  } catch (e) {
    toast('Este browser não deixa guardar dados. As alterações perdem-se ao fechar.');
  }
  setTheme(currentTheme());
  render();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}());
