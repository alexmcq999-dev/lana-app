'use strict';
{
/* ---------- основа ---------- */
const DEMO = document.documentElement.hasAttribute('data-demo');   // просмотр с примерами, без установки
const KEY = DEMO ? 'lana.demo' : 'lana.v1';
const $ = (s, r = document) => r.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 10);
const num = (v, d = 0) => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : d; };
const ru = (n) => String(n ?? '').replace('.', ',');
const plural = (n, a, b, c) => { const m = n % 100, k = n % 10; return m > 10 && m < 15 ? c : k === 1 ? a : k > 1 && k < 5 ? b : c; };
const cnt = (n, a, b, c) => n + ' ' + plural(n, a, b, c);

/* ---------- даты: только местное время ---------- */
const p2 = (n) => String(n).padStart(2, '0');
const iso = (d) => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
const dt = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const today = () => iso(new Date());
const plus = (s, n) => { const d = dt(s); d.setDate(d.getDate() + n); return iso(d); };
const wd = (s) => (dt(s).getDay() + 6) % 7;                         // 0 = понедельник
const MON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const MO = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
const IN = ['январе', 'феврале', 'марте', 'апреле', 'мае', 'июне', 'июле', 'августе', 'сентябре', 'октябре', 'ноябре', 'декабре'];
const WD = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'];
const WDL = ['понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота', 'воскресенье'];
const dm = (s) => { const d = dt(s); return d.getDate() + ' ' + MON[d.getMonth()] + (Math.abs(d - new Date()) > 300 * 864e5 ? ' ' + d.getFullYear() : ''); };
const near = (s) => { const t = today(); return s === t ? 'сегодня' : s === plus(t, 1) ? 'завтра' : s === plus(t, -1) ? 'вчера' : dm(s); };
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const EVERY = [['', 'Не повторять'], ['1w', 'Каждую неделю'], ['2w', 'Раз в 2 недели'], ['3w', 'Раз в 3 недели'], ['4w', 'Раз в 4 недели'], ['1m', 'Раз в месяц'], ['2m', 'Раз в 2 месяца'], ['3m', 'Раз в 3 месяца'], ['6m', 'Раз в полгода'], ['12m', 'Раз в год']];
const everyText = (e) => (EVERY.find((x) => x[0] === e) || EVERY[0])[1];
const jump = (s, e) => {
  const n = parseInt(e, 10);
  if (e.endsWith('w')) return plus(s, n * 7);
  const d = dt(s), day = d.getDate();
  d.setDate(1); d.setMonth(d.getMonth() + n);
  d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
  return iso(d);
};

/* ---------- готовые комплексы и шаблоны ---------- */
const mv = (name, sec, hint) => ({ name, sec, hint });
const ROUTINES = () => [
  { id: uid(), name: 'Растяжка спины', days: [], time: '', moves: [
    mv('Кошка и корова', 90, 'На четвереньках. На вдохе мягко прогибай спину, на выдохе округляй.'),
    mv('Поза ребёнка', 90, 'Таз к пяткам, руки вперёд, лоб на коврик. Дыши спокойно.'),
    mv('Скручивание лёжа', 120, 'Колени в одну сторону, взгляд в другую. На середине поменяй сторону.'),
    mv('Вытяжение у стены', 90, 'Ладони на стене, шаг назад, грудь тянется вниз. Колени мягкие.'),
    mv('Колени к груди', 90, 'Лёжа на спине обними колени и плавно покачивайся.')] },
  { id: uid(), name: 'Шея и плечи', days: [], time: '', moves: [
    mv('Наклоны головы', 60, 'Ухо медленно тянется к плечу. Плечи опущены, без рывков.'),
    mv('Повороты головы', 60, 'Смотри через плечо, задерживайся на пару вдохов.'),
    mv('Круги плечами', 60, 'Полминуты назад, полминуты вперёд.'),
    mv('Раскрытие груди', 60, 'Сцепи руки за спиной, своди лопатки, тянись макушкой вверх.'),
    mv('Подбородок назад', 60, 'Мягко отводи подбородок назад, удлиняя шею.')] },
  { id: uid(), name: 'Дыхание перед сном', days: [], time: '', moves: [
    mv('Дыхание животом', 60, 'Ладонь на животе. Вдох носом, живот поднимается.'),
    mv('Длинный выдох', 120, 'Вдох на 4 счёта, выдох на 6. Если тяжело, дыши как удобно.'),
    mv('Тишина', 60, 'Просто лежи и отпускай напряжение в лице и плечах.')] }
];
const ex = (name, sets, reps, kg = '') => ({ id: uid(), name, sets, reps, kg });
const GYMS = {
  legs: () => ({ id: uid(), name: 'Ноги и ягодицы', days: [], time: '', exs: [ex('Ягодичный мост', 4, 12), ex('Румынская тяга', 3, 10), ex('Выпады с гантелями', 3, 12), ex('Отведение в кроссовере', 3, 15)] }),
  back: () => ({ id: uid(), name: 'Спина и руки', days: [], time: '', exs: [ex('Тяга верхнего блока', 4, 12), ex('Тяга горизонтального блока', 3, 12), ex('Подъём гантелей на бицепс', 3, 12), ex('Разгибание рук на блоке', 3, 12)] }),
  body: () => ({ id: uid(), name: 'Всё тело', days: [], time: '', exs: [ex('Жим ногами', 3, 12), ex('Тяга верхнего блока', 3, 12), ex('Жим гантелей сидя', 3, 10), ex('Планка, секунд', 3, 40)] })
};
const blank = () => ({ v: 1, name: 'Лана', start: today(), done: {}, gym: [], logs: {}, routines: ROUTINES(), supps: [], beauty: [], med: [], results: [], imp: [], pers: [], sound: true, backup: '', demo: false });

function example() {
  const t = today(), s = blank();
  s.demo = true; s.start = plus(t, -40);
  const g = [GYMS.legs(), GYMS.back(), GYMS.body()];
  [[35, 12], [30, 10], [8, 12], [10, 15]].forEach(([kg, r], i) => { g[0].exs[i].kg = kg; g[0].exs[i].reps = r; });
  [[30, 12], [27.5, 12], [6, 12], [15, 12]].forEach(([kg], i) => { g[1].exs[i].kg = kg; });
  g[0].days = [wd(t)]; g[1].days = [(wd(t) + 2) % 7]; g[2].days = [(wd(t) + 4) % 7];
  g.forEach((x) => { x.time = '18:30'; });
  s.gym = g;
  [[28, 25], [21, 27.5], [14, 32.5], [7, 35]].forEach(([ago, kg]) => {
    const d = plus(t, -ago);
    s.logs[d + '|' + g[0].id] = { sets: Object.fromEntries(g[0].exs.map((e, i) => [e.id, Array.from({ length: e.sets }, () => ({ kg: i ? e.kg : kg, reps: e.reps, on: true }))])) };
  });
  s.routines[0].days = [0, 1, 2, 3, 4, 5, 6]; s.routines[0].time = '09:30';
  s.supps = [
    { id: uid(), name: 'Омега-3', per: 1, unit: 'капсула', times: ['09:00'], how: 'Во время завтрака', stock: 24, full: 60, until: '', from: s.start },
    { id: uid(), name: 'Витамин D', per: 1, unit: 'капсула', times: ['09:00'], how: 'Во время завтрака', stock: 41, full: 60, until: '', from: s.start },
    { id: uid(), name: 'Магний', per: 1, unit: 'капсула', times: ['21:30'], how: 'Перед сном', stock: 6, full: 60, until: '', from: s.start }];
  s.beauty = [
    { id: uid(), name: 'Маникюр', date: t, time: '15:00', every: '3w', master: 'Аня', price: 2500, shade: '#d6336c', note: '', hist: [] },
    { id: uid(), name: 'Брови', date: plus(t, 7), time: '12:00', every: '4w', master: '', price: 1500, shade: '', note: '', hist: [] },
    { id: uid(), name: 'Чистка лица', date: plus(t, 23), time: '18:00', every: '2m', master: '', price: 4000, shade: '', note: '', hist: [] }];
  s.med = [
    { id: uid(), name: 'Стоматолог', date: plus(t, 6), time: '11:00', every: '6m', place: '', note: 'Взять прошлый снимок', hist: [] },
    { id: uid(), name: 'Терапевт', date: plus(t, 40), time: '', every: '12m', place: '', note: '', hist: [] },
    { id: uid(), name: 'Анализ крови', date: plus(t, 140), time: '', every: '6m', place: '', note: '', hist: [] }];
  s.imp = [
    { id: uid(), name: 'Оплатить страховку', date: t, every: '12m', hist: [] },
    { id: uid(), name: 'Забрать посылку', date: plus(t, 2), every: '', hist: [] },
    { id: uid(), name: 'Продлить паспорт', date: plus(t, 24), every: '', hist: [] }];
  s.pers = ['Выбрать подарок маме', 'Разобрать шкаф', 'Отнести пальто в химчистку'].map((name) => ({ id: uid(), name }));
  s.done[t] = { ['s|' + s.supps[0].id + '|09:00']: { q: 0 }, ['r|' + s.routines[0].id]: { q: 0 } };
  return s;
}

/* ---------- хранение ---------- */
let S, route = 'today', day = today(), bad = false;
const load = () => { try { const r = JSON.parse(localStorage.getItem(KEY)); return r && r.v ? { ...blank(), ...r } : null; } catch { return null; } };
const save = () => {
  try { localStorage.setItem(KEY, JSON.stringify(S)); bad = false; pushSoon(); }
  catch { if (!bad && !DEMO) toast('Не получается сохранить. Проверь свободное место на телефоне'); bad = true; }
};
let dbp;
const db = () => (dbp ??= new Promise((ok, no) => { const r = indexedDB.open(KEY, 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }).catch((e) => { dbp = null; throw e; }));
const fdb = async (mode, fn) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('f', mode), q = fn(t.objectStore('f')); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); }); };
const fput = (id, b) => fdb('readwrite', (s) => s.put(b, id));
const fget = (id) => fdb('readonly', (s) => s.get(id));
const fdel = (id) => fdb('readwrite', (s) => s.delete(id));

/* Переход на новый день: сделанное с повтором получает следующую дату */
function roll() {
  const t = today();
  for (const k of ['imp', 'beauty', 'med']) for (const x of S[k]) {
    if (!x.on || x.on >= t || x.arch) continue;
    if (x.every && x.date) {
      let n = jump(k === 'imp' ? x.date : x.on, x.every);
      while (n <= x.on) n = jump(n, x.every);
      x.date = n; x.on = '';
    } else x.arch = true;
  }
  for (const x of S.pers) if (x.on && x.on < t) x.arch = true;
}

/* ---------- отметки ---------- */
const LIST = { s: 'supps', g: 'gym', r: 'routines', b: 'beauty', m: 'med', i: 'imp', p: 'pers' };
const find = (k, id) => S[LIST[k]].find((x) => x.id === id);
const isDone = (key, d) => !!(S.done[d] && S.done[d][key]);
function mark(key, d, val) {
  const [k, id] = key.split('|'), x = find(k, id);
  if (!x) return;
  if ('bmip'.includes(k)) {
    x.on = x.on ? '' : today();
    if (k !== 'p') {
      x.hist = (x.hist || []).filter((h) => h.date !== today());
      if (x.on) x.hist.push({ date: today(), price: num(x.price) });
    }
    return;
  }
  const m = (S.done[d] ??= {}), on = val ?? !m[key];
  if (on === !!m[key]) return;
  if (on) {
    let q = 0;
    if (k === 's' && x.stock !== '' && x.stock != null) { q = Math.min(num(x.stock), num(x.per, 1)); x.stock = num(x.stock) - q; }
    m[key] = { q };
  } else { if (k === 's' && x.stock !== '' && x.stock != null) x.stock = num(x.stock) + (m[key].q || 0); delete m[key]; }
}
const COL = { s: '#7a5600', g: '#a63a12', r: '#2f6b34', b: '#a81f55', m: '#155f8a', i: '#6d1238', p: '#5341ac' };
const NAME = { s: 'БАДы', g: 'Тренировка в зале', r: 'Упражнения', b: 'Бьюти', m: 'Медчекап' };

/* Всё, что приходится на день */
function agenda(d) {
  const t = today(), out = [];
  const add = (key, name, sub, time, on, go, extra) => out.push({ key, k: key[0], name, sub, time: time || '', on, go, lock: d > t, ...extra });
  for (const x of S.imp) {
    const here = d === t ? (x.on === t || (!x.on && !x.arch && x.date && x.date <= t)) : d > t ? !x.on && !x.arch && x.date === d : false;
    if (here) add('i|' + x.id, x.name, d !== t ? 'Важное' : x.date < t ? 'Важное, срок был ' + near(x.date) : x.date === t ? 'Важное, срок сегодня' : 'Важное', '', x.on === t && d === t, 'tasks');
    else if (d < t && (x.hist || []).some((h) => h.date === d)) add('i|' + x.id, x.name, 'Важное', '', true, 'tasks', { lock: true });
  }
  for (const s of S.supps) if ((s.from || S.start) <= d && (!s.until || s.until >= d)) for (const tm of s.times) {
    const key = 's|' + s.id + '|' + tm;
    add(key, s.name, 'БАДы, ' + amount(s), tm, isDone(key, d), 'supps');
  }
  for (const [k, list] of [['g', S.gym], ['r', S.routines]]) for (const x of list) {
    const key = k + '|' + x.id, on = isDone(key, d);
    if (on || ((x.days || []).includes(wd(d)) && (d >= (x.from || S.start)))) add(key, x.name, NAME[k], x.time, on, (k === 'g' ? 'gym/' : 'play/') + x.id);
  }
  for (const [k, list] of [['b', S.beauty], ['m', S.med]]) for (const x of list) {
    const go = k === 'b' ? 'beauty' : 'med';
    if (d === t && (x.on === t || (!x.on && !x.arch && x.date && x.date <= t))) add(k + '|' + x.id, x.name, NAME[k] + (x.date < t && !x.on ? ', было ' + near(x.date) : ''), x.date === t ? x.time : '', x.on === t, go);
    else if (d > t && !x.on && !x.arch && x.date === d) add(k + '|' + x.id, x.name, NAME[k], x.time, false, go);
    else if (d < t && (x.hist || []).some((h) => h.date === d)) add(k + '|' + x.id, x.name, NAME[k], '', true, go, { lock: true });
  }
  return out.sort((a, b) => (a.time || '99').localeCompare(b.time || '99'));
}
const amount = (s) => (ru(num(s.per, 1)) + ' ' + (s.unit || 'капсула')).trim();
const daysLeft = (s) => (s.stock === '' || s.stock == null ? null : Math.floor(num(s.stock) / Math.max(0.01, num(s.per, 1) * s.times.length)));

/* ---------- рисунки ---------- */
const TICK = '<svg aria-hidden="true" width="28" height="28" viewBox="0 0 28 28"><circle cx="14" cy="14" r="12.5"/><path d="M8.5 14.5l4 4 7-8.5"/></svg>';
const PLUS = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22"><path d="M11 3v16M3 11h16" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>';
const CROSS = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18"><path d="M3 3l12 12M15 3L3 15" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
const svg = (box, body, cls = '', st = '') => `<svg aria-hidden="true" class="${cls}" style="${st}" viewBox="${box}">${body}</svg>`;
const A = {
  gym: '<g transform="rotate(-24 60 60)"><rect x="6" y="55" width="108" height="10" rx="5" fill="#7a2a0c"/><rect x="16" y="30" width="16" height="60" rx="7" fill="#d9562a"/><rect x="16" y="66" width="16" height="24" rx="7" fill="#c44a20"/><rect x="34" y="40" width="11" height="40" rx="5" fill="#b8421b"/><rect x="75" y="40" width="11" height="40" rx="5" fill="#b8421b"/><rect x="88" y="30" width="16" height="60" rx="7" fill="#d9562a"/><rect x="88" y="66" width="16" height="24" rx="7" fill="#c44a20"/></g>',
  mat: '<rect x="32" y="40" width="96" height="48" fill="#5da564"/><rect x="32" y="76" width="96" height="12" fill="#4a9152"/><rect x="78" y="40" width="9" height="48" fill="#2f6b34"/><circle cx="34" cy="64" r="24" fill="#3f8a48"/><circle cx="34" cy="64" r="16" fill="none" stroke="#b9dfb6" stroke-width="3"/><circle cx="34" cy="64" r="7" fill="none" stroke="#b9dfb6" stroke-width="3"/>',
  pill: '<g transform="rotate(-38 60 60)"><rect x="8" y="38" width="104" height="44" rx="22" fill="#eda912"/><path d="M60 38h30a22 22 0 0 1 0 44h-30z" fill="#fffaf0"/><rect x="24" y="46" width="28" height="7" rx="3.5" fill="#fbd673"/></g>',
  nail: '<rect x="46" y="4" width="28" height="54" rx="6" fill="#4a0f28"/><rect x="28" y="54" width="64" height="62" rx="16" fill="#d6336c"/><rect x="38" y="66" width="8" height="34" rx="4" fill="#f59ab8"/>',
  heart: '<path d="M60 106C20 76 8 54 8 38C8 20 22 10 37 10C49 10 57 18 60 25C63 18 71 10 83 10C98 10 112 20 112 38C112 54 100 76 60 106Z" fill="#2a83bd"/><path d="M60 106C100 76 112 54 112 38C112 29 108.5 22 103 17C104 50 86 78 50 98.5Z" fill="#1f6d9f"/><path d="M16 54h26l8-16 12 32 9-16h33" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>',
  book: '<g transform="rotate(8 60 60)"><rect x="24" y="10" width="76" height="104" rx="10" fill="#6a55cf"/><path d="M34 10h8v104h-8a10 10 0 0 1-10-10V20a10 10 0 0 1 10-10z" fill="#4c39ad"/><rect x="54" y="30" width="34" height="20" rx="4" fill="#fff"/></g>',
  flag: '<rect x="30" y="12" width="7" height="104" rx="3.5" fill="#f9c7d4"/><path d="M37 18C58 8 74 30 104 18L94 42L104 66C74 78 58 56 37 66Z" fill="#e0457b"/><path d="M37 18C48 13 56 16 64 20V64C56 60 48 61 37 66Z" fill="#c2255c"/>'
};
function flower(done, all) {
  const n = Math.min(12, Math.max(5, all || 6)), f = all ? (all >= 5 && all <= 12 ? done : Math.round(done / all * n)) : n;
  const w = Math.min(46, 92 * Math.tan(Math.PI / n) * 0.76).toFixed(1);
  let p = '';
  for (let i = 0; i < n; i++) p += `<path class="petal" d="M0 0C-${w * 0.85} -18 -${w} -74 0 -92C${w} -74 ${w * 0.85} -18 0 0Z" transform="rotate(${360 / n * i})" fill="${i < f ? '#c2255c' : '#fdeaef'}"/>`;
  return `<g stroke="#f9c7d4" stroke-width="3">${p}</g><circle r="19" fill="#f6b73c"/><circle r="11" fill="#e2962a"/>`;
}

/* ---------- экраны ---------- */
const THEME = { today: ['#f9c7d4', '#a81f55'], menu: ['#ffffff', '#a81f55'], gym: ['#ffd9c7', '#a63a12'], play: ['#d5ead2', '#2f6b34'], routines: ['#d5ead2', '#2f6b34'], supps: ['#fbe7a8', '#7a5600'], beauty: ['#fbd0de', '#a81f55'], med: ['#cbe5f5', '#155f8a'], tasks: ['#6d1238', '#5341ac'], settings: ['#f9c7d4', '#a81f55'] };
const chk = (key, on, name, lock, d) => `<button class="chk" data-act="tick" data-key="${esc(key)}" data-d="${d || ''}" aria-pressed="${!!on}" aria-label="Отметить: ${esc(name)}"${lock ? ' disabled' : ''}>${TICK}</button>`;
const backBtn = (to = 'menu', label = 'Разделы') => `<button class="back" data-go="${to}">‹ ${label}</button>`;
const hero = (art, title, sub, more = '', to, label) => `<header class="hero">${art}<div class="txt">${backBtn(to, label)}<h1>${esc(title)}</h1>${sub ? `<p>${esc(sub)}</p>` : ''}${more}</div></header>`;
const addBtn = (kind, label) => `<button class="plus" data-act="new" data-kind="${kind}" aria-label="${label}">${PLUS}</button>`;

const V = {
  today() {
    const t = today(), list = agenda(day), n = list.filter((x) => x.on).length, all = list.length, h = new Date().getHours();
    const hi = h < 5 ? 'Доброй ночи' : h < 12 ? 'Доброе утро' : h < 18 ? 'Добрый день' : 'Добрый вечер';
    const mon = plus(day, -wd(day));
    const title = day === t ? 'Сегодня' : cap(near(day));
    const line = (x) => `<div class="row${x.on ? ' done' : ''}${x.k === 'i' ? ' hot' : ''}" ${x.k === 'i' ? '' : `style="--c:${COL[x.k]}"`}>${chk(x.key, x.on, x.name, x.lock, day)}<button class="what" data-go="${x.go}"><b>${esc(x.name)}</b><small>${esc(x.sub)}</small></button><span class="when">${esc(x.time)}</span></div>`;
    const rest = list.filter((x) => x.k !== 'i');
    const parts = [['Утро', (m) => m && m < '12'], ['День', (m) => m >= '12' && m < '17'], ['Вечер', (m) => m >= '17'], ['В любое время', (m) => !m]];
    const body = list.filter((x) => x.k === 'i').map(line).join('') + parts.map(([nm, ok]) => { const r = rest.filter((x) => ok(x.time)); return r.length ? `<h2 class="part">${nm}</h2>${r.map(line).join('')}` : ''; }).join('');
    const nothing = !S.supps.length && !S.gym.length && !S.beauty.length && !S.med.length && !S.imp.length;
    const old = !DEMO && !S.demo && !nothing && (!S.backup ? plus(S.start, 14) < t : plus(S.backup, 30) < t);
    return `<header class="hero" id="today-hero">${svg('-100 -100 200 200', flower(n, all), 'art', 'right:-24px;top:max(4px,calc(env(safe-area-inset-top) - 10px));width:min(222px,54vw)')}
      <div class="txt"><p style="margin:14px 0 4px;color:var(--ink);font-weight:500">${day === t ? esc(hi + (S.name ? ', ' + S.name : '')) : cap(WDL[wd(day)])}</p><h1>${esc(title)}</h1>
      ${day === t ? `<p>${cap(WDL[wd(day)])}, ${dm(day)}</p>` : ''}
      <div class="count">${all ? (n === all ? 'Всё сделано' : `Сделано ${n} из ${all}`) : 'Свободный день'}</div></div>
      <div class="week"><button data-act="day" data-d="${plus(day, -7)}" aria-label="Прошлая неделя">‹</button>${WD.map((w, i) => { const d = plus(mon, i); return `<button data-act="day" data-d="${d}" class="${d === t ? 'now' : ''}" ${d === day ? 'aria-current="date"' : ''} aria-label="${WDL[i]}, ${dm(d)}">${w}<b>${dt(d).getDate()}</b></button>`; }).join('')}<button data-act="day" data-d="${plus(day, 7)}" aria-label="Следующая неделя">›</button></div></header>
      <section class="pad" style="padding-top:14px">${body || (nothing
        ? `<div class="empty"><b>Здесь соберётся твой день</b><span class="note">Добавь БАДы, тренировку или запись к мастеру, и они появятся тут сами в нужный день.</span><button class="btn" data-go="menu">Открыть разделы</button></div>`
        : `<div class="empty"><b>На этот день ничего нет</b><span class="note">Можно отдыхать.</span></div>`)}
      ${old ? '<button class="warn" data-go="settings"><span><b>Пора сделать копию</b><small>Чтобы данные не потерялись</small></span><span aria-hidden="true">›</span></button>' : ''}
      ${S.demo ? '<p class="note" style="margin-top:18px">Сейчас здесь примеры. Убрать их можно в настройках.</p>' : ''}</section>`;
  },

  menu() {
    const t = today(), up = (l) => l.filter((x) => !x.arch && !x.on && x.date).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0];
    const im = S.imp.filter((x) => !x.arch && !x.on), hot = im.filter((x) => x.date && x.date <= t).length, pe = S.pers.filter((x) => !x.arch && !x.on).length;
    let g = 'Добавить программу';
    for (let i = 0; i < 7 && S.gym.length; i++) { const d = plus(t, i), x = S.gym.find((y) => y.days.includes(wd(d))); if (x) { g = cap(i < 2 ? near(d) : WDL[wd(d)]) + (x.time ? ' в ' + x.time : ''); break; } g = cnt(S.gym.length, 'программа', 'программы', 'программ'); }
    const b = up(S.beauty), m = up(S.med), sLeft = agenda(t).filter((x) => x.k === 's' && !x.on).length;
    const tile = (to, bg, c, a, name, sub, w) => `<button class="tile${w ? ' wide' : ''}" data-go="${to}" style="--bg:${bg};--c:${c}"><b>${name}</b><small>${esc(sub)}</small>${svg('0 0 120 120', A[a])}</button>`;
    return `<section class="pad" style="padding-top:max(22px,env(safe-area-inset-top))"><div class="head"><h1>Разделы</h1><button class="link" data-go="settings">Настройки</button></div><div class="tiles">
      ${tile('tasks', '#6d1238', '#ffd5e2', 'flag', 'Важные дела', im.length ? cnt(im.length, 'дело', 'дела', 'дел') + (hot ? ', на сегодня ' + hot : '') : 'Всё спокойно', 1)}
      ${tile('gym', '#ffd9c7', '#8f300d', 'gym', 'Тренировки', g)}
      ${tile('routines', '#d5ead2', '#2a6130', 'mat', 'Упражнения', cnt(S.routines.length, 'комплекс', 'комплекса', 'комплексов'))}
      ${tile('supps', '#fbe7a8', '#6e4d00', 'pill', 'БАДы', !S.supps.length ? 'Добавить первый' : sLeft ? 'Осталось принять: ' + sLeft : 'На сегодня всё')}
      ${tile('beauty', '#fbd0de', '#981848', 'nail', 'Бьюти', b ? b.name + ' ' + near(b.date) : 'Добавить запись')}
      ${tile('med', '#cbe5f5', '#12557c', 'heart', 'Медчекап', m ? m.name + ' ' + near(m.date) : 'Составить план')}
      ${tile('tasks', '#ddd8fa', '#4a389f', 'book', 'Личные дела', pe ? cnt(pe, 'дело', 'дела', 'дел') + ' без срока' : 'Список пуст')}</div></section>`;
  },

  gym(id) {
    const art = svg('0 0 120 120', A.gym, 'art', 'right:-34px;top:calc(env(safe-area-inset-top) * .6);width:206px');
    if (!id) {
      const t = today(), when = (x) => (x.days.length ? x.days.map((d) => WD[d]).join(', ') + (x.time ? ' в ' + x.time : '') : 'Без расписания');
      return hero(art, 'Тренировки', S.gym.length ? '' : 'Программы, подходы и веса') + `<section class="pad"><div class="head"><h2>Программы</h2>${addBtn('gym', 'Новая программа')}</div>
        ${S.gym.map((x) => `<button class="card" data-go="gym/${x.id}"><b>${esc(x.name)}</b><small>${esc(when(x))}. ${cnt(x.exs.length, 'упражнение', 'упражнения', 'упражнений')}${isDone('g|' + x.id, t) ? '. Сегодня сделано' : ''}</small></button>`).join('')}
        <div class="empty"><b>${S.gym.length ? 'Добавить готовую' : 'Начать с готовой'}</b><span class="note">Веса и подходы потом меняются под себя.</span>
        <div class="chips" style="margin-top:14px">${[['legs', 'Ноги и ягодицы'], ['back', 'Спина и руки'], ['body', 'Всё тело']].map(([k, n]) => `<button data-act="tpl" data-k="${k}" style="background:#fff">${n}</button>`).join('')}</div></div></section>`;
    }
    const x = find('g', id); if (!x) return V.gym();
    const L = log(x), cur = x.exs.find((e) => e.id === openEx) || x.exs.find((e) => L.sets[e.id].some((s) => !s.on)) || x.exs[0];
    const doneOf = (e) => L.sets[e.id].filter((s) => s.on).length, fin = isDone('g|' + id, today());
    let main = '';
    if (cur) {
      const sets = L.sets[cur.id], i = sets.findIndex((s) => !s.on), last = history_(cur.id).filter((h) => h.d < today()).pop();
      main = `<div class="head"><h2>${esc(cur.name)}</h2><span style="color:var(--strong);font-weight:500;white-space:nowrap">${doneOf(cur)} из ${sets.length}</span></div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:6px"><span class="note">${last ? `В прошлый раз ${last.kg ? ru(last.kg) + ' кг на ' : ''}${last.reps} ${plural(last.reps, 'повтор', 'повтора', 'повторов')}` : 'Первый раз, начни с лёгкого веса'}</span>${history_(cur.id).length ? `<button class="link" data-act="hist" data-id="${cur.id}">Прогресс</button>` : ''}</div>
        ${sets.map((s, k) => `<div class="set${s.on ? ' on' : ''}"><span>Подход ${k + 1}</span><label><input id="kg${k}" inputmode="decimal" value="${esc(ru(s.kg))}" placeholder="–" data-set="${cur.id}|${k}|kg" aria-label="Вес, подход ${k + 1}">кг</label><label>×<input id="rp${k}" inputmode="numeric" value="${esc(s.reps)}" data-set="${cur.id}|${k}|reps" aria-label="Повторы, подход ${k + 1}"></label><button class="chk" data-act="set" data-id="${cur.id}" data-i="${k}" aria-pressed="${!!s.on}" aria-label="Подход ${k + 1} сделан">${TICK}</button></div>`).join('')}
        ${i >= 0 ? `<button class="btn" style="margin-top:12px" data-act="set" data-id="${cur.id}" data-i="${i}">Подход ${i + 1} сделан</button>` : fin ? '<button class="btn line" style="margin-top:12px" data-go="today">Тренировка сделана, на главную</button>' : x.exs.some((e) => doneOf(e) < L.sets[e.id].length) ? `<button class="btn" style="margin-top:12px" data-act="nextex">Следующее упражнение</button>` : ''}`;
    }
    const others = x.exs.filter((e) => e !== cur);
    return hero(art, x.name, x.days.length ? cap(x.days.map((d) => WD[d]).join(', ')) + (x.time ? ' в ' + x.time : '') : cnt(x.exs.length, 'упражнение', 'упражнения', 'упражнений'), '', 'gym', 'Тренировки') + `<section class="pad">${main || '<div class="empty"><b>Пока нет упражнений</b><span class="note">Добавь их в программу.</span></div>'}
      ${others.length ? `<h2 class="part" style="margin-top:20px">Остальные</h2>${others.map((e) => `<button class="ex" data-act="open" data-id="${e.id}"><span>${esc(e.name)}</span><small>${doneOf(e) ? `${doneOf(e)} из ${L.sets[e.id].length}` : cnt(L.sets[e.id].length, 'подход', 'подхода', 'подходов')}</small></button>`).join('')}` : ''}
      <div class="two" style="margin-top:20px"><button class="btn line" data-act="edit" data-kind="gym" data-id="${id}">Изменить</button><button class="btn line" data-act="tick" data-key="g|${id}" data-d="${today()}">${fin ? 'Снять отметку' : 'Завершить'}</button></div></section>`;
  },

  routines() {
    const t = today(), len = (x) => Math.max(1, Math.round(x.moves.reduce((a, m) => a + num(m.sec), 0) / 60));
    return hero(svg('0 0 120 120', A.mat, 'art', 'right:-60px;bottom:-46px;width:196px'), 'Упражнения', 'Спина, шея, дыхание', '<div style="height:44px"></div>') + `<section class="pad"><div class="head"><h2>Комплексы</h2>${addBtn('routine', 'Новый комплекс')}</div>
      ${S.routines.map((x) => `<button class="card" data-go="play/${x.id}"><b>${esc(x.name)}</b><small>${cnt(len(x), 'минута', 'минуты', 'минут')}, ${cnt(x.moves.length, 'упражнение', 'упражнения', 'упражнений')}${x.days.length ? '. ' + cap(x.days.length === 7 ? 'каждый день' : x.days.map((d) => WD[d]).join(', ')) + (x.time ? ' в ' + x.time : '') : ''}${isDone('r|' + x.id, t) ? '. Сегодня сделано' : ''}</small></button>`).join('')}
      <p class="note" style="margin-top:16px">Двигайся без боли. Если что-то болит или есть диагноз, сначала покажи комплекс врачу.</p></section>`;
  },

  play(id) {
    const x = find('r', id); if (!x) return V.routines();
    if (P.id !== id) { P = { id, i: 0, left: num((x.moves[0] || {}).sec, 60), run: false, end: 0 }; }
    if (P.i >= x.moves.length) { P.i = 0; P.left = num((x.moves[0] || {}).sec, 60); }
    const m = x.moves[P.i];
    if (!m) return hero('', x.name, 'Пока нет упражнений', '', 'routines', 'Упражнения') + `<section class="pad"><button class="btn" data-act="edit" data-kind="routine" data-id="${id}">Добавить упражнения</button></section>`;
    const R = 716.3;
    return `<div class="player"><header class="hero" style="padding-bottom:0"><div class="txt" style="max-width:none"><div class="head">${backBtn('routines', 'Упражнения')}<button class="link" data-act="edit" data-kind="routine" data-id="${id}">Изменить</button></div><h1 style="font-size:34px">${esc(x.name)}</h1></div></header>
      <div class="ring">${svg('0 0 256 256', `<circle cx="128" cy="128" r="104" fill="#fff"/><circle cx="128" cy="128" r="114" fill="none" stroke="#b3d6b0" stroke-width="16"/><circle id="arc" cx="128" cy="128" r="114" fill="none" stroke="#2f6b34" stroke-width="16" stroke-linecap="round" stroke-dasharray="${R}" stroke-dashoffset="${R * (1 - P.left / num(m.sec, 60))}" transform="rotate(-90 128 128)"/>`)}<div><time id="clock">${clock(P.left)}</time><b style="font-weight:600;font-size:17px;line-height:1.2">${esc(m.name)}</b><span style="font-size:14px;color:#2a6130">${P.i + 1} из ${x.moves.length}</span></div></div>
      <p class="hint">${esc(m.hint)}</p>
      <div class="two" style="margin:12px 20px 0"><button class="btn" data-act="run">${P.run ? 'Пауза' : P.left < num(m.sec, 60) ? 'Продолжить' : 'Начать'}</button><button class="btn line" data-act="skip">${P.i + 1 < x.moves.length ? 'Следующее' : 'Закончить'}</button></div>
      <div class="moves">${x.moves.map((q, i) => `<button data-act="move" data-i="${i}" aria-pressed="${i === P.i}"><span>${esc(q.name)}</span><small>${clock(num(q.sec))}</small></button>`).join('')}</div></div>`;
  },

  supps() {
    const t = today(), act = S.supps.filter((s) => !s.until || s.until >= t), jar = act.filter((s) => daysLeft(s) != null), low = jar.filter((s) => daysLeft(s) <= 7);
    const C = [['#7a5600', '#f3b92f'], ['#b8421b', '#f08a4b'], ['#4c39ad', '#8f7be6'], ['#2f6b34', '#6fb377'], ['#155f8a', '#5aa9d8'], ['#a81f55', '#e87aa2']];
    const list = agenda(t).filter((x) => x.k === 's');
    return `<header class="hero"><div class="txt" style="max-width:none">${backBtn()}<h1>БАДы</h1><p>${jar.length ? 'На сколько дней ещё хватит' : 'Что принимать и когда'}</p></div>
      ${jar.length ? `<div class="jars">${jar.map((s) => { const c = C[S.supps.indexOf(s) % C.length], d = daysLeft(s); return `<button class="jar${d <= 7 ? ' low' : ''}" data-act="edit" data-kind="supp" data-id="${s.id}" aria-label="${esc(s.name)}, хватит на ${cnt(d, 'день', 'дня', 'дней')}" style="--lid:${c[0]};--fill:${c[1]};--lvl:${Math.max(4, Math.min(92, num(s.stock) / Math.max(1, num(s.full, 60)) * 92))}%"><u></u><i></i><span><b>${d}</b>${esc(s.name)}</span></button>`; }).join('')}</div>` : svg('0 0 120 120', A.pill, 'art', 'right:-10px;bottom:-34px;width:170px')}</header>
      <section class="pad"><div class="head"><h2>Принять сегодня</h2>${addBtn('supp', 'Добавить БАД')}</div>
      ${list.map((x) => { const s = find('s', x.key.split('|')[1]); return `<div class="row${x.on ? ' done' : ''}">${chk(x.key, x.on, x.name, false, t)}<button class="what" data-act="edit" data-kind="supp" data-id="${s.id}"><b>${esc(x.name)}</b><small style="color:var(--soft)">${esc(amount(s) + (s.how ? ', ' + s.how.toLowerCase() : ''))}</small></button><span class="when">${esc(x.time)}</span></div>`; }).join('') || '<div class="empty"><b>Список пуст</b><span class="note">Добавь, что принимаешь: название, количество и время. В нужный час это появится на главном экране.</span></div>'}
      ${low.map((s) => { const has = S.pers.some((p) => !p.arch && !p.on && p.name === 'Купить ' + s.name); return `<button class="warn" ${has ? 'data-go="tasks"' : `data-act="buy" data-id="${s.id}"`}><span><b>${esc(s.name)} заканчивается</b><small>${has ? 'Покупка уже в личных делах' : 'Нажми, чтобы добавить в личные дела'}</small></span><span aria-hidden="true">${has ? '›' : '+'}</span></button>`; }).join('')}
      <p class="note" style="margin-top:16px">Что и сколько принимать, решай с врачом. Приложение только напоминает.</p>
      ${S.supps.length > act.length ? `<details><summary>Завершённые курсы</summary>${S.supps.filter((s) => !act.includes(s)).map((s) => `<button class="ex" data-act="edit" data-kind="supp" data-id="${s.id}"><span>${esc(s.name)}</span><small>до ${dm(s.until)}</small></button>`).join('')}</details>` : ''}</section>`;
  },

  beauty() {
    const live = S.beauty.filter((x) => !x.arch).sort((a, b) => ((a.date || '9') + a.time).localeCompare((b.date || '9') + b.time)), n = live.find((x) => !x.on && x.date) || live[0];
    const m = today().slice(0, 7), sum = S.beauty.flatMap((x) => x.hist || []).filter((h) => h.date.startsWith(m)).reduce((a, h) => a + num(h.price), 0);
    const col = hex((n && n.shade) || '#d6336c'), hist = S.beauty.flatMap((x) => (x.hist || []).map((h) => ({ ...h, name: x.name }))).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 30);
    const bottle = `<rect x="54" y="0" width="52" height="116" rx="12" fill="#4a0f28"/><rect x="62" y="10" width="7" height="92" rx="3.5" fill="#7d2a4a"/><rect x="58" y="112" width="44" height="22" fill="#e9e1e4"/><rect x="14" y="130" width="132" height="230" rx="34" fill="#fff"/><rect x="22" y="146" width="116" height="220" rx="28" fill="${col}"/><rect x="36" y="166" width="12" height="80" rx="6" fill="#fff" opacity=".45"/>`;
    return hero(svg('0 0 160 262', bottle, 'art', 'right:12px;top:calc(max(18px,env(safe-area-inset-top)) + 22px);width:150px'), 'Бьюти', '', `<div class="next" style="min-height:118px">${n ? `<small>${n.on ? 'Сделано сегодня' : 'Ближайшее'}</small><b>${esc(n.name)}</b>${n.date ? `${cap(near(n.date))}${n.time ? ' в ' + esc(n.time) : ''}` : 'Без даты'}<br><small>${esc([n.master && 'Мастер ' + n.master, num(n.price) && num(n.price).toLocaleString('ru') + ' ₽'].filter(Boolean).join(', '))}</small>` : '<small>Маникюр, брови, уход: всё с датами и повтором</small>'}</div>`) +
      `<section class="pad"><div class="head"><h2>Записи</h2>${addBtn('beauty', 'Новая процедура')}</div>${live.map((x) => dateRow(x, 'b', 'beauty')).join('') || '<div class="empty"><b>Записей пока нет</b><span class="note">Добавь процедуру и укажи, как часто её повторять. Следующая дата посчитается сама.</span></div>'}
      ${sum ? `<p style="margin-top:16px;font-weight:500">В ${IN[new Date().getMonth()]} на красоту: ${sum.toLocaleString('ru')} ₽</p>` : ''}
      ${hist.length ? `<details><summary>История</summary>${hist.map((h) => `<div class="ex"><span>${esc(h.name)}</span><small>${dm(h.date)}</small></div>`).join('')}</details>` : ''}</section>`;
  },

  med() {
    const t = today(), live = S.med.filter((x) => !x.arch).sort((a, b) => ((a.date || '9') + a.time).localeCompare((b.date || '9') + b.time)), n = live.find((x) => !x.on && x.date);
    const d0 = dt(t), cells = Array.from({ length: 12 }, (_, i) => { const d = new Date(d0.getFullYear(), d0.getMonth() + i, 1, 12); return { k: iso(d).slice(0, 7), m: d.getMonth(), y: d.getFullYear(), v: [] }; });
    for (const x of live) if (x.date) for (let q = x.date, g = 0; g < 60; g++) { const c = cells.find((y) => y.k === q.slice(0, 7)); if (c && (q !== x.date || !x.on)) c.v.push(x.name); if (!x.every || q.slice(0, 7) > cells[11].k) break; q = jump(q, x.every); }
    return hero(svg('0 0 120 120', A.heart, 'art', 'right:-46px;top:calc(env(safe-area-inset-top) * .7 + 22px);width:214px'), 'Медчекап', '', `<div class="next" style="min-height:96px">${n ? `<small>Ближайший визит</small><b>${esc(n.name)}</b>${cap(near(n.date))}, ${WD[wd(n.date)]}${n.time ? ', ' + esc(n.time) : ''}` : '<small>План визитов и результаты в одном месте</small>'}</div>`) +
      `<section class="pad"><h2>Год вперёд</h2><div class="year">${cells.map((c) => `<div class="${c.v.length ? 'on' : ''}">${cap(MO[c.m])}${c.m === 0 ? ' ' + c.y : ''}${c.v.length ? `<b>${esc(c.v.length > 1 ? cnt(c.v.length, 'визит', 'визита', 'визитов') : c.v[0])}</b>` : ''}</div>`).join('')}</div>
      <div class="head" style="margin-top:18px"><h2>Визиты и анализы</h2>${addBtn('med', 'Новый визит')}</div>${live.map((x) => dateRow(x, 'm', 'med')).join('') || '<div class="empty"><b>План пока пуст</b><span class="note">Добавь врача или анализ и как часто его повторять.</span></div>'}
      <div class="head" style="margin-top:18px"><h2>Результаты</h2>${addBtn('result', 'Добавить результат')}</div>
      ${S.results.slice().sort((a, b) => b.date.localeCompare(a.date)).map((r) => `<button class="date" data-act="result" data-id="${r.id}"><span><b>${dt(r.date).getDate()}</b>${MO[dt(r.date).getMonth()]}</span><span><strong>${esc(r.name)}</strong><small>${dt(r.date).getFullYear()}${r.file ? ', ' + (r.type === 'application/pdf' ? 'PDF' : 'фото') : ''}</small></span><span aria-hidden="true">›</span></button>`).join('') || '<p class="note">Сюда можно сохранить фото или PDF с анализами.</p>'}
      <p class="note" style="margin-top:16px">Всё хранится только на этом телефоне.</p></section>`;
  },

  tasks() {
    const t = today(), im = S.imp.filter((x) => !x.arch).sort((a, b) => (a.date || '9').localeCompare(b.date || '9')), pe = S.pers.filter((x) => !x.arch), arch = [...S.imp, ...S.pers].filter((x) => x.arch).sort((a, b) => (b.on || '').localeCompare(a.on || ''));
    return `<div style="background:#ddd8fa;min-height:100dvh;margin-bottom:calc(-1 * var(--tabs) - 24px);padding-bottom:calc(var(--tabs) + 24px)"><header class="hero top">${svg('0 0 120 120', A.flag, 'art', 'right:64px;top:calc(env(safe-area-inset-top) * .8 + 2px);width:108px')}
      <div class="head" style="position:relative;margin-top:12px"><h1>Важные</h1>${addBtn('imp', 'Новое важное дело')}</div><p style="color:#ffd5e2;margin:4px 0 14px">${im.some((x) => !x.on) ? 'Сначала то, что горит' : 'Срочного нет'}</p>
      ${im.map((x) => `<div class="row${x.on ? ' done' : ''}">${chk('i|' + x.id, x.on, x.name)}<button class="what" data-act="edit" data-kind="imp" data-id="${x.id}"><b>${esc(x.name)}</b>${x.every ? `<small style="color:#ffd5e2">${everyText(x.every)}</small>` : ''}</button>${x.date ? `<span class="tag${x.date <= t && !x.on ? ' now' : ''}">${x.date < t ? 'срок ' + near(x.date) : x.date === t ? 'сегодня' : 'до ' + (x.date === plus(t, 1) ? 'завтра' : dm(x.date))}</span>` : ''}</div>`).join('')}</header>
      <section class="pad" style="--strong:#5341ac"><h1 style="font-size:30px;margin-bottom:6px">Личные</h1>
      ${pe.map((x) => `<div class="row${x.on ? ' done' : ''}">${chk('p|' + x.id, x.on, x.name)}<button class="what" data-act="edit" data-kind="pers" data-id="${x.id}"><b>${esc(x.name)}</b></button></div>`).join('')}
      <form class="add" id="addp"><input id="newp" placeholder="Новое дело" aria-label="Новое личное дело" autocomplete="off" enterkeyhint="done" maxlength="120"><button aria-label="Добавить дело">${PLUS}</button></form>
      ${arch.length ? `<details><summary>Выполнено: ${arch.length}</summary>${arch.slice(0, 50).map((x) => `<div class="ex" style="border-color:#c9c2f3"><span>${esc(x.name)}</span><small>${x.on ? dm(x.on) : ''}</small></div>`).join('')}<button class="link" data-act="clear">Очистить список</button></details>` : ''}</section></div>`;
  },

  settings() {
    return hero('', 'Настройки', '') + `<section class="pad"><div class="f"><label for="nm">Как к тебе обращаться</label><input id="nm" value="${esc(S.name)}" maxlength="30" autocomplete="off"></div>
      ${pushBox()}<h2 style="margin-top:28px">${PURL ? 'Календарь' : 'Напоминания'}</h2>${PU.on ? '<p class="note" style="margin-top:6px">Нужен, только если не хочешь пользоваться уведомлениями: вместе они будут напоминать дважды.</p>' : ''}<p class="note" style="margin:6px 0 12px">Приложение соберёт файл с расписанием: БАДы, тренировки, упражнения, записи, визиты и важные дела. Открой его в Календаре, и айфон будет напоминать сам. Удобно выбрать отдельный календарь «${esc(S.name || 'Моё')}»: перед обновлением его можно удалить целиком.</p><button class="btn" data-act="ics">Собрать файл для Календаря</button>
      <h2 style="margin-top:28px">Резервная копия</h2><p class="note" style="margin:6px 0 12px">${S.backup ? 'Последняя: ' + dm(S.backup) + '. ' : ''}В копии всё, включая результаты анализов. Сохраняй её в «Файлы» или iCloud Drive и никому не пересылай.</p><button class="btn" data-act="backup">Сохранить копию</button><button class="btn line" data-act="pick">Восстановить из копии</button><input type="file" id="imp" accept=".json,application/json" hidden>
      <h2 style="margin-top:28px">Звук таймера</h2><div class="chips" style="margin-top:10px"><button data-act="sound" data-v="1" aria-pressed="${S.sound}">Включён</button><button data-act="sound" data-v="" aria-pressed="${!S.sound}">Выключен</button></div>
      <h2 style="margin-top:28px">Данные</h2><p class="note" style="margin:6px 0 4px">Хранятся только на этом телефоне и никуда не отправляются.</p>${S.demo ? '<button class="btn" style="margin-top:12px" data-act="wipe">Убрать примеры и начать</button>' : `<button class="del" style="margin-top:4px" data-act="wipe">${wiping ? 'Точно стереть? Нажми ещё раз' : 'Стереть все данные'}</button>${DEMO ? '<button class="link" data-act="demo">Вернуть примеры</button>' : ''}`}</section>`;
  }
};
function dateRow(x, k, kind) {
  const t = today(), late = x.date && x.date < t && !x.on;
  return `<div class="row${x.on ? ' done' : ''}" style="border-bottom:1px solid var(--line);margin-left:0"><button class="date" style="border:0;grid-template-columns:54px 1fr" data-act="edit" data-kind="${kind}" data-id="${x.id}"><span>${x.date ? `<b>${dt(x.date).getDate()}</b>${MO[dt(x.date).getMonth()]}, ${WD[wd(x.date)]}` : 'без<br>даты'}</span><span><strong>${esc(x.name)}</strong><small>${esc([late ? 'Дата прошла: отметь или перенеси' : x.time, everyText(x.every) !== EVERY[0][1] && everyText(x.every)].filter(Boolean).join('. '))}</small>${x.note ? `<small style="display:block">${esc(x.note)}</small>` : ''}</span></button>${x.date && x.date <= t ? chk(k + '|' + x.id, x.on, x.name) : ''}</div>`;
}
const hex = (c) => (/^#[0-9a-f]{6}$/i.test(c) ? c : '#d6336c');
const clock = (s) => Math.floor(s / 60) + ':' + p2(Math.max(0, Math.ceil(s) % 60));

const TABS = [['today', 'Сегодня', '<circle cx="13" cy="13" r="4.5"/><path d="M13 2.5v3M13 20.5v3M2.5 13h3M20.5 13h3M5.6 5.6l2.1 2.1M18.3 18.3l2.1 2.1M5.6 20.4l2.1-2.1M18.3 7.7l2.1-2.1"/>'], ['menu', 'Разделы', '<rect x="3.5" y="3.5" width="8" height="8" rx="2.5"/><rect x="14.5" y="3.5" width="8" height="8" rx="2.5"/><rect x="3.5" y="14.5" width="8" height="8" rx="2.5"/><rect x="14.5" y="14.5" width="8" height="8" rx="2.5"/>'], ['tasks', 'Дела', '<path d="M3.5 7l2 2 3.5-4M3.5 18l2 2 3.5-4M13 7.5h9.5M13 18.5h9.5"/>']];
function render(top) {
  const [r, id] = route.split('/'), th = THEME[r] || THEME.today, root = document.documentElement.style;
  root.setProperty('--tint', th[0]); root.setProperty('--strong', th[1]);
  $('meta[name=theme-color]').content = th[0];
  $('#app').innerHTML = (V[r] || V.today)(id);
  const tab = r === 'today' || r === 'tasks' ? r : 'menu';
  $('#tabs').innerHTML = TABS.map(([k, n, p]) => `<button data-go="${k}" ${k === tab ? 'aria-current="page"' : ''}><svg aria-hidden="true" width="26" height="26" viewBox="0 0 26 26" fill="${k === tab && k !== 'tasks' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>${n}</button>`).join('');
  if (top) scrollTo(0, 0);
}
function go(to) {
  if (to === route) { if (to === 'today' && day !== today()) { day = today(); } render(true); return; }
  if (DEMO) { show(to); return; }
  location.hash = '/' + to;
}
function show(to) {
  if (route.startsWith('play/') && P.run && to !== route) stop();
  if (to === 'today') day = today();
  route = to || 'today'; openEx = null; wiping = false;
  render(true);
}
const commit = (top) => { save(); render(top); };

/* ---------- тренировка ---------- */
let openEx = null, wiping = false;
function history_(exId) {
  return Object.keys(S.logs).sort().map((k) => { const s = ((S.logs[k].sets || {})[exId] || []).filter((x) => x.on); if (!s.length) return null; const b = s.reduce((a, x) => (num(x.kg) >= num(a.kg) ? x : a)); return { d: k.split('|')[0], kg: num(b.kg), reps: num(b.reps) }; }).filter(Boolean);
}
function log(x) {
  const key = today() + '|' + x.id, saved = S.logs[key], L = saved || { sets: {} };
  for (const e of x.exs) {
    const want = Math.max(1, Math.min(12, num(e.sets, 3))), have = L.sets[e.id] || (L.sets[e.id] = []);
    const prevKey = Object.keys(S.logs).filter((k) => k < today() && (S.logs[k].sets || {})[e.id]?.some((s) => s.on)).sort().pop(), prev = prevKey ? S.logs[prevKey].sets[e.id] : [];
    while (have.length < want) { const p = prev[have.length] || {}; have.push({ kg: p.kg ?? e.kg ?? '', reps: p.reps ?? e.reps, on: false }); }
    while (have.length > want && !have[have.length - 1].on) have.pop();
  }
  return L;
}
function setLog(id, fn) { const x = find('g', id), L = log(x); S.logs[today() + '|' + id] = L; fn(L, x); }

/* отдых между подходами */
let restEnd = 0, restT;
function rest(sec) {
  clearInterval(restT); restEnd = Date.now() + sec * 1000;
  const el = $('#rest'), tick = () => { const l = (restEnd - Date.now()) / 1000; if (l <= 0) { norest(); beep(2); return; } $('b', el).textContent = 'Отдых ' + clock(l); };
  el.innerHTML = '<b></b><button data-act="norest">Пропустить</button>'; el.hidden = false; document.body.classList.add('resting'); tick(); restT = setInterval(tick, 250);
}
const norest = () => { clearInterval(restT); $('#rest').hidden = true; document.body.classList.remove('resting'); };

/* ---------- таймер упражнений ---------- */
let P = {}, playT, lock, ac;
const wake = async (on) => { try { if (on) lock = await navigator.wakeLock.request('screen'); else { await lock?.release(); lock = null; } } catch { /* экран просто погаснет как обычно */ } };
function beep(n = 1) {
  if (!S.sound || !ac) return;
  try { for (let i = 0; i < n; i++) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.28; o.frequency.value = 660; o.connect(g); g.connect(ac.destination); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24); o.start(t); o.stop(t + 0.26); } } catch { /* без звука */ }
}
const audio = () => { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch { /* без звука */ } };
function start() { P.run = true; P.end = Date.now() + P.left * 1000; clearInterval(playT); playT = setInterval(step, 200); wake(true); }
function stop() { if (P.run) P.left = Math.max(1, (P.end - Date.now()) / 1000); P.run = false; clearInterval(playT); wake(false); }
function finish() {
  const x = find('r', P.id); stop(); mark('r|' + P.id, today(), true); P = {};
  save(); beep(3); go('routines'); toast(`${x.name}: сделано`);
}
function step() {
  const x = find('r', P.id); if (!x) return stop();
  let l = (P.end - Date.now()) / 1000, moved = false;
  while (l <= 0) {
    if (P.i + 1 >= x.moves.length) { finish(); return; }
    P.i++; P.end += num(x.moves[P.i].sec, 60) * 1000; l = (P.end - Date.now()) / 1000; moved = true;
  }
  P.left = l;
  if (moved) { beep(); render(); return; }
  const c = $('#clock'); if (!c) return;
  c.textContent = clock(l); $('#arc').setAttribute('stroke-dashoffset', 716.3 * (1 - l / num(x.moves[P.i].sec, 60)));
}

/* ---------- формы ---------- */
const SHADES = [['#d6336c', 'малина'], ['#8c1236', 'вишня'], ['#c62828', 'красный'], ['#e8a598', 'пудра'], ['#f1d3c8', 'нюд'], ['#6b3a78', 'слива'], ['#2b1420', 'тёмный'], ['#9fc3dd', 'голубой']];
const FORM = {
  gym: { list: 'gym', title: 'Программа', make: () => ({ name: '', days: [], time: '', exs: [ex('', 3, 12)] }), f: [['name', 'text', 'Название', 'Например, ноги и ягодицы'], ['days', 'days', 'Дни'], ['time', 'time', 'Во сколько'], ['exs', 'exs', 'Упражнения']] },
  routine: { list: 'routines', title: 'Комплекс', make: () => ({ name: '', days: [], time: '', moves: [mv('', 60, '')] }), f: [['name', 'text', 'Название', 'Например, утренняя разминка'], ['days', 'days', 'Дни'], ['time', 'time', 'Во сколько'], ['moves', 'moves', 'Упражнения']] },
  supp: { list: 'supps', title: 'БАД', make: () => ({ name: '', per: 1, unit: 'капсула', times: ['09:00'], how: '', stock: '', full: '', until: '' }), f: [['name', 'text', 'Название', 'Например, омега-3'], [['per', 'num', 'За один приём'], ['unit', 'text', 'Чего', 'капсула']], ['times', 'times', 'Во сколько принимать'], ['how', 'text', 'Как принимать', 'Например, во время еды'], [['stock', 'num', 'Осталось в банке'], ['until', 'date', 'Курс до']]], hint: 'Укажи остаток, и приложение посчитает, на сколько дней хватит. Если курс без срока, дату оставь пустой.' },
  beauty: { list: 'beauty', title: 'Процедура', make: () => ({ name: '', date: today(), time: '', every: '', master: '', price: '', shade: '', note: '', hist: [] }), f: [['name', 'text', 'Название', 'Например, маникюр'], [['date', 'date', 'Дата'], ['time', 'time', 'Время']], ['every', 'every', 'Повтор'], [['master', 'text', 'Мастер'], ['price', 'num', 'Цена, ₽']], ['shade', 'shade', 'Оттенок лака'], ['note', 'area', 'Заметка']] },
  med: { list: 'med', title: 'Визит или анализ', make: () => ({ name: '', date: today(), time: '', every: '', place: '', note: '', hist: [] }), f: [['name', 'text', 'Врач или анализ', 'Например, стоматолог'], [['date', 'date', 'Дата'], ['time', 'time', 'Время']], ['every', 'every', 'Повтор'], ['place', 'text', 'Где'], ['note', 'area', 'Что спросить или взять с собой']] },
  result: { list: 'results', title: 'Результат', make: () => ({ name: '', date: today(), note: '', file: '' }), f: [['name', 'text', 'Что это', 'Например, анализ крови'], ['date', 'date', 'Дата'], ['file', 'file', 'Фото или PDF'], ['note', 'area', 'Заметка']] },
  imp: { list: 'imp', title: 'Важное дело', make: () => ({ name: '', date: today(), every: '', hist: [] }), f: [['name', 'text', 'Что сделать', 'Например, оплатить страховку'], ['date', 'date', 'Срок'], ['every', 'every', 'Повтор']] },
  pers: { list: 'pers', title: 'Личное дело', make: () => ({ name: '' }), f: [['name', 'text', 'Что сделать']] }
};
let F = null;
const clone = (o) => JSON.parse(JSON.stringify(o));
function openForm(kind, id) {
  const c = FORM[kind], old = id && S[c.list].find((x) => x.id === id);
  F = { kind, c, old, v: old ? clone(old) : c.make(), blob: null, err: '' };
  drawForm(); $('#sheet').showModal(); $('#sheet').scrollTop = 0;
}
function field([k, type, label, ph]) {
  const v = F.v[k], id = 'f-' + k, lab = `<label for="${id}">${label}</label>`;
  const inp = (t, extra = '') => `${lab}<input id="${id}" type="${t}" data-k="${k}" value="${esc(v)}" placeholder="${esc(ph || '')}" autocomplete="off" ${extra}>`;
  switch (type) {
    case 'text': return `<div class="f${F.err === k ? ' bad' : ''}">${inp('text', 'maxlength="120"')}${F.err === k ? '<div class="err">Напиши название</div>' : ''}</div>`;
    case 'num': return `<div class="f">${inp('text', 'inputmode="decimal" maxlength="9"').replace(/value="([\d.]*)"/, (m, q) => `value="${ru(q)}"`)}</div>`;
    case 'date': case 'time': return `<div class="f">${inp(type)}</div>`;
    case 'area': return `<div class="f">${lab}<textarea id="${id}" data-k="${k}" maxlength="600">${esc(v)}</textarea></div>`;
    case 'every': return `<div class="f">${lab}<select id="${id}" data-k="${k}">${EVERY.map(([a, b]) => `<option value="${a}"${a === v ? ' selected' : ''}>${b}</option>`).join('')}</select></div>`;
    case 'days': return `<div class="f"><span class="l">${label}</span><div class="chips days">${WD.map((w, i) => `<button type="button" data-f="day" data-i="${i}" aria-pressed="${v.includes(i)}" aria-label="${WDL[i]}">${w}</button>`).join('')}</div></div>`;
    case 'shade': return `<div class="f"><span class="l">${label}</span><div class="chips">${SHADES.map(([c, n]) => `<button type="button" class="shade" style="--s:${c}" data-f="shade" data-v="${c}" aria-pressed="${v === c}" aria-label="${n}"></button>`).join('')}</div></div>`;
    case 'times': return `<div class="f"><span class="l">${label}</span>${v.map((t, i) => `<div class="item"><div class="t"><input type="time" id="f-t${i}" data-k="times.${i}" value="${esc(t)}" aria-label="Время приёма ${i + 1}">${v.length > 1 ? `<button type="button" class="x" data-f="rm" data-l="times" data-i="${i}" aria-label="Убрать время">${CROSS}</button>` : '<span></span>'}</div></div>`).join('')}${v.length < 6 ? '<button type="button" class="link" data-f="add" data-l="times">+ Ещё приём</button>' : ''}</div>`;
    case 'exs': return `<div class="f"><span class="l">${label}</span>${v.map((e, i) => `<div class="item"><div class="t"><input id="f-e${i}" data-k="exs.${i}.name" value="${esc(e.name)}" placeholder="Название" aria-label="Упражнение ${i + 1}" maxlength="80"><button type="button" class="x" data-f="rm" data-l="exs" data-i="${i}" aria-label="Убрать упражнение">${CROSS}</button></div><div class="g">${[['sets', 'Подходы'], ['reps', 'Повторы'], ['kg', 'Вес, кг']].map(([a, b]) => `<label>${b}<input id="f-e${i}${a}" data-k="exs.${i}.${a}" value="${esc(ru(e[a]))}" inputmode="decimal" maxlength="6"></label>`).join('')}</div></div>`).join('')}<button type="button" class="link" data-f="add" data-l="exs">+ Упражнение</button></div>`;
    case 'moves': return `<div class="f"><span class="l">${label}</span>${v.map((e, i) => `<div class="item"><div class="t"><input id="f-m${i}" data-k="moves.${i}.name" value="${esc(e.name)}" placeholder="Название" aria-label="Упражнение ${i + 1}" maxlength="80"><button type="button" class="x" data-f="rm" data-l="moves" data-i="${i}" aria-label="Убрать упражнение">${CROSS}</button></div><div class="g" style="grid-template-columns:90px 1fr"><label>Секунды<input id="f-m${i}s" data-k="moves.${i}.sec" value="${esc(e.sec)}" inputmode="numeric" maxlength="4"></label><label>Подсказка<input id="f-m${i}h" data-k="moves.${i}.hint" value="${esc(e.hint)}" maxlength="200"></label></div></div>`).join('')}<button type="button" class="link" data-f="add" data-l="moves">+ Упражнение</button></div>`;
    case 'file': return `<div class="f">${lab}<input id="${id}" type="file" accept="image/*,application/pdf" style="padding:13px 14px">${F.v.file && !F.blob ? '<div class="note" style="margin-top:6px">Файл уже сохранён. Новый заменит его.</div>' : ''}</div>`;
  }
  return '';
}
function drawForm() {
  const y = $('#sheet').scrollTop;
  $('#sheet').innerHTML = `<form id="sform" novalidate><div class="shead"><button type="button" data-act="close">Отмена</button><h2 id="sheet-title">${F.c.title}</h2><button>Готово</button></div><div class="sbody">${F.c.f.map((x) => (Array.isArray(x[0]) ? `<div class="f"><div class="pair" style="align-items:end">${x.map(field).join('').replace(/class="f/g, 'style="margin:0" class="f')}</div></div>` : field(x))).join('')}${F.c.hint ? `<p class="note" style="margin-top:12px">${F.c.hint}</p>` : ''}${F.old ? '<button type="button" class="del" data-act="del">Удалить</button>' : ''}</div></form>`;
  $('#sheet').scrollTop = y;
}
const setPath = (o, path, val) => { const p = path.split('.'); while (p.length > 1) o = o[p.shift()]; o[p[0]] = val; };
async function submit() {
  const v = F.v, k = F.kind;
  v.name = String(v.name || '').trim();
  if (!v.name) { F.err = 'name'; drawForm(); $('#f-name').focus(); return; }
  if (k === 'gym') { v.exs = v.exs.filter((e) => e.name.trim()).map((e) => ({ ...e, sets: Math.max(1, Math.min(12, Math.round(num(e.sets, 3)))), reps: num(e.reps, 12), kg: e.kg === '' ? '' : num(e.kg, '') })); if (openEx && !v.exs.some((e) => e.id === openEx)) openEx = null; }
  if (k === 'routine') { v.moves = v.moves.filter((e) => e.name.trim()).map((e) => ({ ...e, sec: Math.max(5, Math.min(3600, Math.round(num(e.sec, 60)))) })); if (P.id === v.id) { stop(); P = {}; } }
  if (k === 'supp') {
    v.per = Math.max(0.01, num(v.per, 1)); v.times = [...new Set(v.times.filter(Boolean))].sort(); if (!v.times.length) v.times = ['09:00'];
    v.stock = String(v.stock ?? '').trim() === '' ? '' : Math.max(0, num(v.stock));
    if (v.stock !== '' && (!F.old || v.stock > num(F.old.stock) || !num(v.full))) v.full = v.stock;
    v.from ??= today();
  }
  if (k === 'beauty') v.price = String(v.price ?? '').trim() === '' ? '' : num(v.price);
  if ('gymroutine'.includes(k)) v.from ??= today();
  if (F.old && 'date' in v && v.date !== F.old.date && k !== 'result' && v.on) v.on = '';
  if (k === 'result') {
    v.date ||= today();
    if (F.blob) {
      if (F.blob.size > 25e6) { toast('Файл больше 25 МБ, выбери поменьше'); return; }
      const fid = uid();
      try { await fput(fid, new Blob([await F.blob.arrayBuffer()], { type: F.blob.type })); if (F.old && F.old.file) fdel(F.old.file).catch(() => {}); v.file = fid; v.type = F.blob.type; }
      catch { toast('Файл не сохранился. Проверь свободное место'); return; }
    }
  }
  const L = S[F.c.list];
  if (F.old) Object.assign(F.old, v); else L.push({ id: uid(), ...v });
  $('#sheet').close(); commit();
}
function del() {
  const L = S[F.c.list], i = L.indexOf(F.old), x = F.old, r = route;
  if (i < 0) return;
  L.splice(i, 1); $('#sheet').close();
  if (route.endsWith('/' + x.id)) go(route.split('/')[0] === 'gym' ? 'gym' : 'routines');
  commit();
  let undone = false;
  toast('Удалено', 'Вернуть', () => { undone = true; L.splice(i, 0, x); save(); route === r ? render() : go(r); });
  if (x.file) setTimeout(() => { if (!undone) fdel(x.file).catch(() => {}); }, 9000);
}

/* ---------- окна ---------- */
function sheet(title, body) { F = null; $('#sheet').innerHTML = `<div class="shead"><button data-act="close">Закрыть</button><h2 id="sheet-title">${esc(title)}</h2><span></span></div><div class="sbody">${body}</div>`; if (!$('#sheet').open) $('#sheet').showModal(); $('#sheet').scrollTop = 0; }
let shotUrl, shared;
async function openResult(id) {
  const r = S.results.find((x) => x.id === id); if (!r) return;
  let body = `<p class="note" style="margin-top:12px">${dm(r.date)}</p>${r.note ? `<p style="margin-top:8px;white-space:pre-wrap">${esc(r.note)}</p>` : ''}`; shared = null;
  if (r.file) {
    const b = await fget(r.file).catch(() => null);
    if (b) { if (shotUrl) URL.revokeObjectURL(shotUrl); shotUrl = URL.createObjectURL(b); shared = new File([b], (r.name.replace(/[^\p{L}\p{N} _-]/gu, '') || 'result') + (r.type === 'application/pdf' ? '.pdf' : '.jpg'), { type: b.type }); body += r.type === 'application/pdf' ? '' : `<img class="shot" src="${shotUrl}" alt="${esc(r.name)}">`; body += '<button class="btn" style="margin-top:16px;--strong:#155f8a" data-act="sharefile">Открыть или отправить файл</button>'; }
    else body += '<p class="note" style="margin-top:12px">Файл не найден на этом телефоне.</p>';
  }
  sheet(r.name, body + `<button class="btn line" style="margin-top:10px;--strong:#155f8a" data-act="edit" data-kind="result" data-id="${id}">Изменить</button>`);
}
let toastT, undo;
function toast(text, label, fn) {
  const el = $('#toast'); clearTimeout(toastT); undo = fn;
  el.innerHTML = `<span>${esc(text)}</span>${label ? `<button data-act="undo">${esc(label)}</button>` : ''}`; el.classList.add('on');
  toastT = setTimeout(() => el.classList.remove('on'), label ? 7000 : 3500);
}

/* ---------- файлы: копия и календарь ---------- */
async function give(file) {
  if (DEMO) { toast('Это работает в версии, установленной на телефон'); return false; }
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return true; } }
  catch (e) { if (e.name === 'AbortError') return false; if (e.name === 'NotAllowedError') { toast('Файл готов', 'Открыть', () => give(file).then((ok) => ok && file.done && file.done())); return false; } }
  const a = document.createElement('a'), u = URL.createObjectURL(file); a.href = u; a.download = file.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
  return true;
}
const b64 = (b) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = no; r.readAsDataURL(b); });
async function backup() {
  const files = {};
  for (const r of S.results) if (r.file) { const b = await fget(r.file).catch(() => null); if (b) files[r.file] = { type: b.type, b: await b64(b) }; }
  const f = new File([JSON.stringify({ app: 'lana', v: 1, at: new Date().toISOString(), data: S, files })], `lana-${today()}.json`, { type: 'application/json' });
  f.done = () => { S.backup = today(); commit(); };
  if (await give(f)) f.done();
}
async function restore(file) {
  try {
    const j = JSON.parse(await file.text());
    if (j.app !== 'lana' || !j.data || j.data.v !== 1) throw 0;
    const d = { ...blank(), ...j.data };
    for (const k of ['gym', 'routines', 'supps', 'beauty', 'med', 'results', 'imp', 'pers']) if (!Array.isArray(d[k])) throw 0;
    for (const [id, x] of Object.entries(j.files || {})) await fput(id, new Blob([Uint8Array.from(atob(x.b), (c) => c.charCodeAt(0))], { type: x.type }));
    const prev = S; S = d; S.backup = today(); roll(); commit(); toast('Данные восстановлены', 'Отменить', () => { S = prev; commit(); });
  } catch { toast('Не получилось прочитать файл. Нужна копия из этого приложения'); }
}
function calendar() {
  const out = [], now = new Date().toISOString().replace(/[-:]|\.\d+/g, ''), t = today();
  const E = (s) => String(s).replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n'), D = (d) => d.replace(/-/g, ''), T = (d, m) => D(d) + 'T' + m.replace(':', '') + '00';
  const BY = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];
  const ev = (id, name, d, tm, { rule, alarms, min = 30, note } = {}) => {
    out.push('BEGIN:VEVENT', `UID:${id}@lana`, 'DTSTAMP:' + now, 'SUMMARY:' + E(name));
    if (tm) out.push('DTSTART:' + T(d, tm), `DURATION:PT${min}M`); else out.push('DTSTART;VALUE=DATE:' + D(d), 'DTEND;VALUE=DATE:' + D(plus(d, 1)));
    if (rule) out.push('RRULE:' + rule);
    if (note) out.push('DESCRIPTION:' + E(note));
    for (const a of alarms) out.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + E(name), 'TRIGGER:' + a, 'END:VALARM');
    out.push('END:VEVENT');
  };
  const g = {};
  for (const s of S.supps) if (!s.until || s.until >= t) for (const tm of s.times) (g[tm + '|' + (s.until || '')] ??= []).push(s);
  for (const [k, l] of Object.entries(g)) { const [tm, u] = k.split('|'); ev('supp-' + k.replace(/\W/g, ''), 'Принять: ' + l.map((s) => s.name).join(', '), t, tm, { rule: 'FREQ=DAILY' + (u ? ';UNTIL=' + T(u, '23:59') : ''), alarms: ['PT0M'], min: 5, note: l.map((s) => s.name + ': ' + amount(s) + (s.how ? ', ' + s.how : '')).join('\n') }); }
  for (const [list, al, min] of [[S.gym, '-PT60M', 60], [S.routines, 'PT0M', 10]]) for (const x of list) if (x.days.length && x.time) { let d = t; while (!x.days.includes(wd(d))) d = plus(d, 1); ev(x.id, x.name, d, x.time, { rule: 'FREQ=WEEKLY;BYDAY=' + x.days.slice().sort().map((i) => BY[i]).join(','), alarms: [al], min }); }
  for (const x of [...S.beauty, ...S.med]) if (!x.arch && !x.on && x.date >= t) ev(x.id, x.name, x.date, x.time, { alarms: x.time ? ['-P1D', '-PT2H'] : ['-PT14H', 'PT10H'], min: 60, note: [x.master, x.place, x.note].filter(Boolean).join('\n') });
  for (const x of S.imp) if (!x.arch && !x.on && x.date >= t) ev(x.id, x.name, x.date, '', { alarms: ['-PT14H', 'PT10H'] });
  if (!out.length) { toast('Пока не о чем напоминать: добавь что-нибудь со временем'); return null; }
  const enc = new TextEncoder(), fold = (l) => { let r = '', n = 0; for (const c of l) { const b = enc.encode(c).length; if (n + b > 73) { r += '\r\n '; n = 1; } r += c; n += b; } return r; };
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Lana//RU', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:' + E(S.name || 'Моё'), ...out, 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
}

/* ---------- push-уведомления ----------
   На сервер уходит только время. Тексты лежат в памяти телефона, их читает sw.js. */
const PURL = DEMO ? '' : String(window.LANA_PUSH || '').replace(/\/+$/, ''), PKEY = 'lana.push';
const canPush = () => !!PURL && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
let PU = {}, pushT, pushBusy = false;
try { PU = JSON.parse(localStorage.getItem(PKEY)) || {}; } catch { /* начнём заново */ }
const savePU = () => { try { localStorage.setItem(PKEY, JSON.stringify(PU)); } catch { /* не критично */ } };
function reminders() {
  const t0 = Date.now(), t = today(), out = [];
  const at = (d, tm, shift = 0) => { const [h, m] = tm.split(':').map(Number), x = dt(d); x.setHours(h, m + shift, 0, 0); return x.getTime(); };
  const add = (ms, id, title, body, go) => { if (ms > t0 - 3 * 36e5 && out.length < 800) { const m = Math.floor(ms / 60000); out.push({ t: m, id: id + '-' + m, title, body, go }); } };
  for (let i = 0; i < 45; i++) {
    const d = plus(t, i), g = {};
    for (const s of S.supps) if ((s.from || S.start) <= d && (!s.until || s.until >= d)) for (const tm of s.times) if (!isDone('s|' + s.id + '|' + tm, d)) (g[tm] ??= []).push(s);
    for (const [tm, l] of Object.entries(g)) {
      const body = l.map((s) => s.name + ': ' + amount(s) + (s.how ? ', ' + s.how.toLowerCase() : '')).join('\n');
      add(at(d, tm), 's' + d + tm, 'Пора принять', body, 'today');
      if (PU.again) add(at(d, tm, 30), 's' + d + tm, 'Ещё не отмечено', body, 'today');
    }
    for (const [k, l] of [['g', S.gym], ['r', S.routines]]) for (const x of l) if (x.time && x.days.includes(wd(d)) && !isDone(k + '|' + x.id, d)) {
      if (k === 'g') add(at(d, x.time, -60), k + x.id + d, x.name, 'Тренировка в ' + x.time, 'gym/' + x.id);
      else add(at(d, x.time), k + x.id + d, x.name, 'Время для упражнений', 'play/' + x.id);
    }
  }
  for (const [go, l] of [['beauty', S.beauty], ['med', S.med]]) for (const x of l) if (!x.arch && !x.on && x.date >= t && x.date <= plus(t, 60)) {
    const more = [x.master, x.place, x.note].filter(Boolean).join('. ');
    add(at(plus(x.date, -1), x.time && x.time < '20:00' && x.time > '09:00' ? x.time : '12:00'), go + x.id, x.name, 'Завтра' + (x.time ? ' в ' + x.time : '') + (more ? '. ' + more : ''), go);
    add(x.time ? at(x.date, x.time, -120) : at(x.date, '10:00'), go + x.id + 'd', x.name, 'Сегодня' + (x.time ? ' в ' + x.time : '') + (more ? '. ' + more : ''), go);
  }
  for (const x of S.imp) if (!x.arch && !x.on && x.date && x.date <= plus(t, 60)) {
    if (x.date >= t) { add(at(plus(x.date, -1), '12:00'), 'i' + x.id, x.name, 'Срок завтра', 'tasks'); add(at(x.date, '10:00'), 'i' + x.id, x.name, 'Срок сегодня', 'tasks'); }
    for (let i = 0; i < 7; i++) if (plus(t, i) > x.date && plus(t, i) <= plus(x.date, 3)) add(at(plus(t, i), '10:00'), 'i' + x.id, x.name, 'Срок прошёл, но дело ещё не отмечено', 'tasks');
  }
  return out;
}
const pushKeep = (l) => new Promise((ok, no) => { const r = indexedDB.open('lana-push', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onerror = () => no(r.error); r.onsuccess = () => { const d = r.result, t = d.transaction('k', 'readwrite'); t.objectStore('k').put(l, 'list'); t.oncomplete = () => { d.close(); ok(); }; t.onerror = () => { d.close(); no(t.error); }; }; });
async function call(path, body, keep) {
  const c = new AbortController(), tm = setTimeout(() => c.abort(), 12000);
  try { const r = await fetch(PURL + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: c.signal, keepalive: !!keep } : { signal: c.signal }); const j = await r.json(); if (!r.ok) throw Error(j.error || r.status); return j; }
  finally { clearTimeout(tm); }
}
async function pushSub() {
  const reg = await navigator.serviceWorker.ready, key = (await call('/key')).key;
  let sub = await reg.pushManager.getSubscription();
  if (sub && PU.key && PU.key !== key) { await sub.unsubscribe(); sub = null; }
  sub ||= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)) });
  PU.key = key; PU.sub = sub.toJSON();
}
async function pushSync(keep) {
  clearTimeout(pushT); pushT = 0;
  if (!PU.on || !S || !canPush()) return;
  if (pushBusy) { pushSoon(); return; }
  pushBusy = true;
  try {
    const l = reminders(); await pushKeep(l);
    if (!keep && (Notification.permission !== 'granted' || !(await (await navigator.serviceWorker.ready).pushManager.getSubscription()))) await pushSub();
    await call('/sync', { id: PU.id, sub: PU.sub, times: [...new Set(l.map((x) => x.t))].filter((m) => m * 60000 > Date.now()) }, keep);
    PU.last = Date.now(); PU.err = '';
  } catch (e) { PU.err = String(e.message || e); }
  pushBusy = false; savePU();
}
function pushSoon() { if (PU.on) { clearTimeout(pushT); pushT = setTimeout(pushSync, 1200); } }
function pushBox() {
  if (!PURL) return '';
  if (!canPush()) return '<h2 style="margin-top:28px">Уведомления</h2><p class="note" style="margin:6px 0 0">Включаются только в приложении, открытом с иконки на экране «Домой».</p>';
  const denied = Notification.permission === 'denied', l = PU.last && new Date(PU.last);
  return `<h2 style="margin-top:28px">Уведомления</h2>${PU.on && !denied
    ? `<p class="note" style="margin:6px 0 12px">Включены. ${PU.err ? 'Последние изменения пока не дошли до сервера, попробую при следующем открытии. Если повторяется, включи VPN на минуту.' : l ? 'Расписание обновлено ' + near(iso(l)) + ' в ' + p2(l.getHours()) + ':' + p2(l.getMinutes()) + '.' : ''} Заглядывай в приложение хотя бы раз в месяц, чтобы расписание не закончилось.</p>
      <div class="l note" style="margin-bottom:6px">Если БАД не отмечен, напомнить ещё раз через 30 минут</div><div class="chips" style="margin-bottom:12px"><button data-act="again" data-v="1" aria-pressed="${!!PU.again}">Да</button><button data-act="again" data-v="" aria-pressed="${!PU.again}">Нет</button></div>
      <button class="btn" data-act="pushtest">Прислать проверочное</button><button class="btn line" data-act="pushoff">Выключить</button>`
    : `<p class="note" style="margin:6px 0 12px">${denied ? 'Уведомления запрещены. Открой Настройки айфона → Уведомления → Лана и разреши их, потом вернись сюда.' : 'Приложение само напомнит про БАДы, тренировки, записи, врачей и важные дела. На сервер уходит только время, без названий.'}</p><button class="btn" data-act="pushon">Включить уведомления</button>`}`;
}

/* ---------- нажатия ---------- */
const ACT = {
  tick(b) { const key = b.dataset.key, d = b.dataset.d || today(), y = scrollY; mark(key, d); commit(); scrollTo(0, y); $(`.chk[data-key="${CSS.escape(key)}"]`)?.focus({ preventScroll: true }); },
  day(b) { day = b.dataset.d; render(); },
  new(b) { openForm(b.dataset.kind); },
  edit(b) { if ($('#sheet').open) $('#sheet').close(); openForm(b.dataset.kind, b.dataset.id); },
  tpl(b) { const x = GYMS[b.dataset.k](); x.from = today(); S.gym.push(x); save(); go('gym/' + x.id); toast('Добавлено. В «Изменить» выбери дни и веса'); },
  open(b) { openEx = b.dataset.id; render(true); },
  nextex() { openEx = null; render(true); },
  set(b) {
    audio();
    const gid = route.split('/')[1], i = +b.dataset.i, eid = b.dataset.id; let on, all;
    setLog(gid, (L, x) => { const s = L.sets[eid]; s[i].on = on = !s[i].on; if (on) for (let k = i + 1; k < s.length; k++) if (!s[k].on && s[k].kg === '') s[k].kg = s[i].kg; all = x.exs.every((e) => L.sets[e.id].every((q) => q.on)); });
    openEx = eid;
    if (all) { mark('g|' + gid, today(), true); norest(); toast('Тренировка сделана'); } else if (on) rest(90); else norest();
    const y = scrollY; commit(); scrollTo(0, y);
  },
  norest, hist(b) {
    const x = S.gym.flatMap((g) => g.exs).find((e) => e.id === b.dataset.id), h = history_(b.dataset.id).slice(-10), top = Math.max(1, ...h.map((q) => q.kg || q.reps));
    sheet(x.name, `<p class="note" style="margin-top:12px">Лучший подход каждой тренировки</p><div class="bars">${h.map((q) => `<div><span>${dt(q.d).getDate()} ${MO[dt(q.d).getMonth()]}</span><i style="width:${(q.kg || q.reps) / top * 100}%">${q.kg ? ru(q.kg) + ' кг × ' + q.reps : cnt(q.reps, 'раз', 'раза', 'раз')}</i></div>`).join('')}</div>`);
  },
  run() { audio(); P.run ? stop() : start(); render(); },
  skip() { const x = find('r', P.id); if (P.i + 1 >= x.moves.length) { finish(); return; } ACT.move({ dataset: { i: P.i + 1 } }); },
  move(b) { const x = find('r', P.id), r = P.run, y = scrollY; P.i = +b.dataset.i; P.left = num(x.moves[P.i].sec, 60); if (r) start(); render(); scrollTo(0, y); },
  buy(b) { const s = find('s', b.dataset.id); S.pers.push({ id: uid(), name: 'Купить ' + s.name }); commit(); toast('Добавлено в личные дела'); },
  result(b) { openResult(b.dataset.id); },
  sharefile() { if (shared) give(shared); },
  clear() { const a = S.imp, p = S.pers; S.imp = a.filter((x) => !x.arch); S.pers = p.filter((x) => !x.arch); commit(); toast('Список очищен', 'Вернуть', () => { S.imp = [...S.imp, ...a.filter((x) => x.arch)]; S.pers = [...S.pers, ...p.filter((x) => x.arch)]; commit(); }); },
  close() { $('#sheet').close(); }, del,
  undo() { $('#toast').classList.remove('on'); undo && undo(); },
  ics() { const c = calendar(); if (c) give(new File([c], 'lana-reminders.ics', { type: 'text/calendar' })); },
  async pushon(b) {
    b.disabled = true; b.textContent = 'Включаю…';
    try {
      const p = await Notification.requestPermission();
      if (p === 'granted') {
        PU.id ||= Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) => x.toString(16).padStart(2, '0')).join('');
        await pushSub(); PU.on = true; await pushSync();
        if (PU.err) { PU.on = false; throw Error(PU.err); }
        toast('Уведомления включены'); await call('/test', { id: PU.id }).catch(() => {});
      }
    } catch (e) { PU.on = false; toast('Не получилось связаться с сервером. Проверь интернет или включи VPN и попробуй ещё раз'); }
    savePU(); if (route === 'settings') render();
  },
  async pushtest(b) { b.disabled = true; await pushSync(); try { if (PU.err) throw 0; await call('/test', { id: PU.id }); toast('Отправлено. Придёт через несколько секунд'); } catch { toast('Не отправилось. Проверь интернет или включи VPN'); } if (route === 'settings') render(); },
  async pushoff() { PU.on = false; savePU(); render(); toast('Уведомления выключены'); try { const s = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); await s?.unsubscribe(); } catch { /* уже выключены */ } call('/off', { id: PU.id }).catch(() => {}); },
  again(b) { PU.again = !!b.dataset.v; savePU(); pushSoon(); render(); },
  backup, pick() { $('#imp').click(); },
  sound(b) { S.sound = !!b.dataset.v; commit(); if (S.sound) { audio(); beep(); } },
  wipe() { if (!S.demo && !wiping) { wiping = true; render(); return; } const name = S.name; for (const r of S.results) if (r.file) fdel(r.file).catch(() => {}); S = blank(); S.name = name; wiping = false; save(); go('today'); toast('Готово, можно заполнять'); },
  demo() { S = example(); save(); go('today'); },
  begin(b) { S = b.dataset.v ? example() : blank(); save(); $('#tabs').hidden = false; render(true); try { navigator.storage?.persist?.(); } catch { /* не обязательно */ } }
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act],[data-go],[data-f]'); if (!b || b.disabled) { if (e.target.id === 'sheet' && !F) $('#sheet').close(); return; }
  if (b.dataset.go) return go(b.dataset.go);
  if (b.dataset.act) return ACT[b.dataset.act](b);
  const v = F.v, f = b.dataset.f, i = +b.dataset.i;
  if (f === 'day') v.days = v.days.includes(i) ? v.days.filter((d) => d !== i) : [...v.days, i].sort();
  if (f === 'shade') v.shade = v.shade === b.dataset.v ? '' : b.dataset.v;
  if (f === 'rm') v[b.dataset.l].splice(i, 1);
  if (f === 'add') v[b.dataset.l].push({ times: () => '21:00', exs: () => ex('', 3, 12), moves: () => mv('', 60, '') }[b.dataset.l]());
  drawForm();
  if (f === 'add') { const el = $({ times: '#f-t', exs: '#f-e', moves: '#f-m' }[b.dataset.l] + (v[b.dataset.l].length - 1)); el?.focus(); }
});
document.addEventListener('input', (e) => {
  const t = e.target;
  if (F && t.dataset.k) { setPath(F.v, t.dataset.k, t.value); if (F.err && t.dataset.k === 'name') { F.err = ''; t.closest('.f').classList.remove('bad'); $('.err')?.remove(); } }
  if (t.dataset.set) { const [eid, i, k] = t.dataset.set.split('|'); setLog(route.split('/')[1], (L) => { L.sets[eid][i][k] = t.value.trim() === '' ? '' : num(t.value, ''); }); save(); }
  if (t.id === 'nm') { S.name = t.value.trim(); save(); }
});
document.addEventListener('change', (e) => {
  if (e.target.id === 'f-file' && F) F.blob = e.target.files[0] || null;
  if (e.target.id === 'imp' && e.target.files[0]) { restore(e.target.files[0]); e.target.value = ''; }
});
document.addEventListener('focusin', (e) => { if (e.target.dataset?.set) e.target.select?.(); });
document.addEventListener('submit', (e) => {
  e.preventDefault();
  if (e.target.id === 'sform') submit();
  if (e.target.id === 'addp') { const v = $('#newp').value.trim(); if (!v) return; S.pers.push({ id: uid(), name: v }); commit(); $('#newp').focus(); }
});
$('#sheet').addEventListener('close', () => { F = null; });

/* ---------- запуск ---------- */
let seen = today();
document.addEventListener('visibilitychange', () => {
  if (!S) return;
  if (document.hidden) { if (pushT) pushSync(true); return; }
  pushSoon();
  if (P.run) wake(true);
  if (seen !== today()) { seen = today(); day = seen; roll(); save(); if (!$('#sheet').open && !P.run) render(); }
});
addEventListener('hashchange', () => { if (S && !DEMO) show(location.hash.slice(2)); });

const ios = /iPhone|iPad|iPod/.test(navigator.userAgent), app = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
const welcome = () => {
  document.documentElement.style.setProperty('--tint', '#f9c7d4'); $('#tabs').hidden = true;
  $('#app').innerHTML = `<div class="install">${svg('-100 -100 200 200', flower(6, 6), 'fl')}<h1>Привет, Лана!</h1><p style="font-size:17px;margin:12px 0 22px">Здесь тренировки, упражнения, БАДы, бьюти, врачи и дела. Каждое сделанное дело закрашивает лепесток.</p><button class="btn" data-act="begin" data-v="">Начать с чистого листа</button><button class="btn line" data-act="begin" data-v="1">Посмотреть с примерами</button></div>`;
};
const boot = () => {
  S = load();
  if (!S && DEMO) { S = example(); save(); }
  if (!S) { welcome(); return; }
  $('#tabs').hidden = false;
  roll(); save(); route = (!DEMO && location.hash.slice(2)) || 'today'; render(true);
};
if (ios && !app && !DEMO) {
  $('#tabs').hidden = true;
  $('#app').innerHTML = `<div class="install">${svg('-100 -100 200 200', flower(6, 6), 'fl')}<h1>Поставь меня на экран</h1><ol><li>Нажми «Поделиться» в Safari. Если кнопки не видно, сначала нажми «•••».</li><li>Выбери «На экран “Домой”».</li><li>Нажми «Добавить» и открой приложение с новой иконки.</li></ol><p class="note" style="color:#5c2a3d">Заполнять нужно уже там: данные из браузера в приложение не переходят.</p><button class="btn line" id="peek">Просто посмотреть в браузере</button></div>`;
  $('#peek').addEventListener('click', boot);
} else boot();

if (!DEMO && 'serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', (e) => { if (S && e.data && e.data.go) { if ($('#sheet').open) $('#sheet').close(); go(e.data.go); } });
if (!DEMO && 'serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
