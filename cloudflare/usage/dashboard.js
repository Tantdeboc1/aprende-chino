import { insights } from './insights.js';

const labels = {
  lesson_answer: 'Primera respuesta de examen', lesson_pass: 'Exámenes aprobados',
  lesson_start: 'Lecciones abiertas', lesson_complete: 'Exámenes de lección terminados',
  exercise_open: 'Ejercicios abiertos', exercise_complete: 'Ejercicios terminados',
  story_open: 'Historias abiertas', story_halfway: 'Lecturas hasta la mitad', story_read: 'Historias leídas',
  dictionary_open: 'Aperturas del diccionario', dictionary_search: 'Búsquedas', dictionary_entry_open: 'Fichas consultadas',
  book_sample_open: 'Muestras abiertas', book_amazon_click: 'Clics en Amazon',
};
const activities = new Map(Object.entries({
  'sov-game': 'Ordena la frase (SOV)', 'complete-sentence': 'Completa la frase',
  'word-search': 'Sopa de letras', 'time-race': 'Contrarreloj', 'pinyin-connection': 'Conecta el pinyin',
  'translation-game': 'Traducción', 'vocabulary-writing': 'Escribe vocabulario',
  'dialogue-order': 'Ordena el diálogo', 'find-intruder': 'Encuentra al intruso',
  'pronunciation-practice': 'Pronunciación', 'dictation-game': 'Dictado', 'echo-speaking': 'Repite en voz alta',
  'tones-ear': 'Escucha los tonos', 'reading-comprehension': 'Comprensión lectora',
  'cefr-exam': 'Examen MCER', 'lesson-exam': 'Examen de lección', 'global-exam': 'Prueba de progreso',
  'level-exam': 'Examen de nivel', review: 'Repaso', connectors: 'Conectores',
  'daily-characters': 'Caracteres del día', 'daily-radicals': 'Radicales del día', 'daily-tones': 'Tonos del día',
  'character-quiz': 'Test de caracteres', 'characters-matching': 'Empareja caracteres',
  'tones-quiz': 'Test de tonos', 'pronunciation-quiz': 'Test de pronunciación',
  'radicals-quiz-1': 'Test de radicales 1', 'radicals-quiz-2': 'Test de radicales 2',
  'writing-hanzi': 'Escritura de hanzi', 'writing-radicals': 'Escritura de radicales',
}));

const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const number = value => value.toLocaleString('es-ES');
const date = iso => new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', timeZone: 'UTC' });

function itemName(event, item) {
  if (event.startsWith('lesson_')) return 'Lección ' + item;
  if (event.startsWith('dictionary_')) return 'Diccionario';
  if (event.startsWith('story_')) return item.replace(/^t(\d+)-h(\d)$/, 'Tema $1 · Historia $2');
  if (event.startsWith('book_')) return item.replace('word-search', 'Sopa de letras')
    .replace('maps', 'Mapas').replace('hanzi', 'Hanzi').replace(/-(es|en)$/, (_, lang) => ' · ' + lang.toUpperCase()).replace('-', ' ');
  return activities.get(item) || item.replaceAll('-', ' ');
}

const groups = [
  ['Ejercicios', 'exercise_open', 'exercise_complete'],
  ['Lecciones', 'lesson_start', 'lesson_complete'],
  ['Exámenes', 'lesson_answer', 'lesson_pass'],
  ['Historias', 'story_open', 'story_halfway', 'story_read'],
  ['Diccionario', 'dictionary_open', 'dictionary_search', 'dictionary_entry_open'],
  ['Biblioteca', 'book_amazon_click'],
];

export function renderDashboard(all, today, days) {
  const { rows, html } = insights(all, today, days);
  const timeline = new Map();
  for (let i = days - 1; i >= 0; i--) {
    timeline.set(new Date(Date.parse(today) - i * 86400000).toISOString().slice(0, 10), 0);
  }
  const totals = new Map();
  const byEvent = new Map();
  let total = 0;
  for (const { day, event, item, total: count } of rows) {
    total += count;
    timeline.set(day, timeline.get(day) + count);
    totals.set(event, (totals.get(event) || 0) + count);
    const items = byEvent.get(event) || new Map();
    items.set(item, (items.get(item) || 0) + count);
    byEvent.set(event, items);
  }
  const dates = [...timeline];
  function graph(points) {
    const peak = Math.max(1, ...points.map(([,n]) => n));
    return points.map(([day, count], i) => {
    const label = days <= 7 || i % 5 === 0 || day === today;
    const caption = date(day) + ' · ' + number(count);
    return `<div class="column" tabindex="0" aria-label="${caption}" title="${caption}">
      <div class="track"><i style="height:${count / peak * 100}%">${count ? '<b>' + number(count) + '</b>' : ''}</i></div>
      <small>${label ? day.slice(-2) : ''}</small><span>${caption}</span></div>`;
  }).join('');
  }
  const bars = graph(dates);
  const trends = [['app', 'Aperturas de la app'], ['day', 'Navegadores activos'], ['session', 'Sesiones de estudio']]
    .map(([item, title]) => {
      const counts = new Map(all.filter(r => r.item === item && ['app_open','study','audience'].includes(r.event))
        .map(r => [r.day, r.total]));
      const points = dates.map(([day]) => [day, counts.get(day) || 0]);
      if (!points.some(([,n]) => n)) return '';
      return `<details class="trend"><summary>${title} por día</summary><div class="bars">${graph(points)}</div></details>`;
    }).join('');
  const cards = groups.map(([title, ...events]) => {
    const entries = events.map(event => {
      const items = [...(byEvent.get(event) || [])].sort((a,b) => b[1] - a[1]);
      const heading = `<div class="line">${labels[event]}<strong>${number(totals.get(event) || 0)}</strong></div>`;
      if (!items.length || title === 'Diccionario') return heading;
      return `<details open><summary>${heading}</summary>${items.map(([id,n]) =>
        `<div class="item" style="--share:${100*n/items[0][1]}%"><span>${escape(itemName(event,id))}</span><b>${number(n)}</b></div>`).join('')}</details>`;
    }).join('');
    return `<article><h2>${title}</h2>${entries}</article>`;
  }).join('');
  const table = rows.map(r => `<tr><td>${date(r.day)}</td><td>${escape(Object.hasOwn(labels,r.event) ? labels[r.event] : r.event)}</td>
    <td>${escape(itemName(r.event,r.item))}</td><td>${number(r.total)}</td></tr>`).join('');
  return `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Estadísticas de HanyuPath</title><style>${css}</style>
<header><strong><em>汉</em> HanyuPath</strong> Panel privado</header>
<main><div class="heading"><h1>Actividad de la app</h1><nav>${[1,7,30].map(n =>
    `<a href="?dias=${n}" ${n === days ? 'aria-current="page"' : ''}>${n === 1 ? 'Hoy' : n + ' días'}</a>`).join('')}</nav></div>
<p>${days > 1 ? date(dates[0][0]) + ' – ' : ''}${date(today)} ${today.slice(0,4)} · Hora de Madrid</p>
<section class="stats">${[['Interacciones',total],['Días con actividad',dates.filter(([,n])=>n).length],
    ['Ejercicios terminados',totals.get('exercise_complete') || 0],['Clics en Amazon',totals.get('book_amazon_click') || 0]]
    .map(([name,n])=>`<div>${name}<strong>${number(n)}</strong></div>`).join('')}</section>
<article class="chart"><h2>Interacciones por día</h2>
${total ? `<div class="bars">${bars}</div>` : '<p>Sin interacciones registradas en este periodo.</p>'}
${trends}<p>Solo se incluyen quienes aceptaron compartir estadísticas. Una persona puede generar varias interacciones. Un día a cero puede incluir uso sin registrar.</p></article>
${html}
<h2>Actividades por categoría</h2><section class="grid">${cards}<article class="note"><h2>Cómo leer los datos</h2>
<p>Abrir y terminar un ejercicio cuentan como dos acciones. La versión anterior contaba algunas acciones una sola vez por pestaña. Los datos sin conexión pueden llegar con retraso.</p>
<p>Terminar un examen no implica aprobarlo. Los clics en Amazon no confirman compras.</p>
<p>Los contadores de audiencia y tiempo se muestran por separado. No se identifican personas ni se miden descargas.</p></article></section>
<details class="log"><summary>Detalle por fecha</summary><div><table><thead><tr><th>Día</th><th>Acción</th><th>Contenido</th><th>Total</th></tr></thead>
<tbody>${table || '<tr><td colspan="4">Sin datos</td></tr>'}</tbody></table></div></details></main></html>`;
}

const css = `
*{box-sizing:border-box}body{margin:0;background:#f4f6f1;color:#163f38;font:15px/1.5 system-ui,sans-serif;font-variant-numeric:tabular-nums}
header,.heading,.line,.item{display:flex;align-items:center;justify-content:space-between;gap:12px}
header{padding:18px max(5%,(100% - 1040px)/2);background:#103e36;color:#c3e6d9;font-size:13px}
header strong{font-size:19px;color:white}em{background:#e25944;padding:3px 7px;border-radius:9px;font-style:normal;margin-right:6px}
main{width:90%;max-width:1040px;margin:34px auto 60px}.heading{flex-wrap:wrap}
h1,h2,p{margin:0}h1{font-size:clamp(26px,4vw,36px);letter-spacing:-.04em}h2{font-size:18px;margin-bottom:12px}
p{color:#506961;font-size:14px;margin-top:8px}nav{display:flex;background:#e3ebe5;border-radius:30px;padding:4px}
a{padding:8px 17px;color:inherit;font-weight:600;text-decoration:none;border-radius:30px}a[aria-current]{background:#126952;color:white}
.stats,.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.stats{grid-template-columns:repeat(4,1fr);margin:24px 0 16px}
article,.stats div,.log{background:white;border-radius:18px;border:1px solid #dae4dc;padding:22px}
.stats div{font-weight:500;color:#506961;font-size:14px;display:flex;flex-direction:column;justify-content:space-between}
.stats strong{display:block;color:#154637;font-size:34px}.stats div:first-child{background:#13634f;color:white}.stats div:first-child strong{color:#b6f4ce}
.insights{margin-bottom:26px}.chart,.log{margin-bottom:16px}.bars{display:flex;gap:1%;margin:36px 0 14px;text-align:center}
.column{position:relative;flex:1;min-width:0}.track{height:116px;display:flex;align-items:end;justify-content:center;background:linear-gradient(#ecf2ee 1px,transparent 1px) 0 0/100% 33.33%}
i{display:block;position:relative;width:min(100%,52px);min-height:3px;background:#1a8567;border-radius:6px 6px 2px 2px;font-style:normal}
i:empty{background:#c9dbd2}.column b{position:absolute;bottom:100%;left:50%;transform:translateX(-50%);font-size:12px}
.column span{display:none;position:absolute;top:15px;left:50%;transform:translateX(-50%);background:#153e34;color:white;padding:5px 9px;border-radius:8px;white-space:nowrap;z-index:1}
.column:hover span,.column:focus span{display:block}.column:first-child span{left:0;transform:none}.column:last-child span{left:auto;right:0;transform:none}
summary{cursor:pointer}summary .line{display:inline-flex;width:calc(100% - 22px)}.line{padding:8px 0}
.line strong{white-space:nowrap;color:#10684d;background:#e5f5ec;border-radius:8px;padding:2px 10px}
.trend{padding:10px 0;border-top:1px solid #dae4dc}.trend summary{font-weight:600}.item{background:linear-gradient(to right,#eef8ef var(--share),transparent var(--share));border-top:1px solid #edf2ef;padding:7px 10px 7px 24px;color:#49655e;font-size:14px;overflow-wrap:anywhere}
.note{background:#eaf1e9}.log{margin-top:16px}.log summary{font-weight:bold}.log div{overflow:auto}table{width:100%;border-collapse:collapse;text-align:left;font-size:14px}td,th{padding:10px;border-bottom:1px solid #dfe9e1}td:last-child,th:last-child{text-align:right}
@media(max-width:750px){.grid{grid-template-columns:1fr}.stats{grid-template-columns:1fr 1fr;gap:10px}article,.stats div,.log{padding:15px}main{margin-top:18px}.column b{display:none}.column span{position:fixed;top:12px;left:50%!important;right:auto!important;transform:translateX(-50%)!important}small{font-size:10px}.stats strong{font-size:28px}}
`;
