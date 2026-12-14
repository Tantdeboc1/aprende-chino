const shift = (day, offset) => new Date(Date.parse(day) + offset * 86400000).toISOString().slice(0, 10);
const ratio = (value, total) => !total || value > total ? '—' :
  Math.round(100 * value / total) + ' % · ' + value + '/' + total;
const line = (name, value) => `<div class="line"><span>${name}</span><strong>${value}</strong></div>`;

export function insights(all, today, days) {
  const start = shift(today, 1 - days);
  const counters = new Map();
  const interactions = [];
  for (const row of all) {
    if (row.day > today) continue;
    if (['audience', 'study', 'app_open', 'milestone'].includes(row.event)) {
      counters.set(row.day + ':' + row.item, row.total);
    } else interactions.push(row);
  }
  function count(item, from = start, through = today) {
    let n = 0;
    for (let day = from; day <= through; day = shift(day, 1)) n += counters.get(day + ':' + item) || 0;
    return n;
  }
  const rows = interactions.filter(r => r.day >= start);
  const weekStart = shift(today, -((new Date(today).getUTCDay() + 6) % 7));
  const monthStart = today.slice(0, 8) + '01';
  const sessions = count('session');
  const avg = sessions ? Math.round(count('seconds') / sessions) : null;
  const first = count('first');
  const active = count('day', today, today);
  const last = interactions.filter(r => r.day < today && r.day >= shift(today,-14));
  const sum = entries => entries.reduce((n,r) => n + r.total, 0);
  const recent = sum(last.filter(r => r.day >= shift(today,-7)));
  const prior = sum(last.filter(r => r.day < shift(today,-7)));
  const change = prior ? Math.round(100 * (recent - prior) / prior) : null;
  const comparison = `<article><h2>Últimos 7 días completos</h2>
    ${line('Interacciones', recent)}${line('7 días anteriores', prior)}
    ${line('Variación', change === null ? 'Sin base' : (change > 0 ? '+' : '') + change + ' %')}
    <p>Excluye hoy. Los días anteriores al inicio de la medición también aparecen a cero.</p></article>`;
  const available = counters.size > 0;
  const pending = '<p>Esperando datos de la nueva versión de la app.</p>';
  const periods = `<article><h2>Navegadores activos</h2>${available ?
    line('Hoy', active) + line('Esta semana', count('week',weekStart)) + line('Este mes', count('month',monthStart)) : pending}
    <p>Periodos naturales desde el lunes y el día 1. Un navegador compartido cuenta una vez. Cambiar de navegador o borrar datos puede aumentar el total.</p></article>`;
  const duration = avg === null ? '—' : Math.floor(avg/60) + ' min ' + avg % 60 + ' s';
  const time = `<article><h2>Estudio en el periodo</h2>${available ?
    line('Aperturas y vueltas a la app', count('app')) + line('Sesiones de estudio', sessions) +
    line('Media activa por sesión', duration) : pending}
    <p>Solo pantallas de estudio visibles. El reloj se pausa tras un minuto sin interacción. Una pausa de 30 minutos o un cambio de día inicia otra sesión.</p></article>`;
  // Comparar primeras activaciones y retornos exactamente N días después.
  function retention(n) {
    const through = shift(today, -1);
    const eligible = count('first', shift(start,-n), shift(through,-n));
    return line('Día ' + n, ratio(count('return-' + n, start, through), eligible));
  }
  const returns = `<article><h2>Retención</h2>${available ? retention(1) + retention(7) : pending}
    <p>De quienes activaron la medición, cuántos volvieron el día exacto indicado. Solo fechas de retorno cerradas del periodo. El guion indica datos insuficientes o incompletos.</p></article>`;
  const started = count('started');
  const finished = count('finished');
  const funnel = `<article><h2>Primer día de medición</h2>${available ?
    line('Activaron las estadísticas', first) + line('Abrieron algún ejercicio', ratio(started, first)) +
    line('Terminaron alguno tras abrir', ratio(finished, started)) : pending}
    <p>Cada paso se compara con el anterior. Incluye personas que ya usaban la app. El día actual sigue abierto.</p></article>`;
  const history = rows.filter(r => r.event === 'story_open' || r.event === 'story_read');
  const stories = sum(history.filter(r => r.event === 'story_open'));
  const exercises = sum(rows.filter(r => r.event === 'exercise_open'));
  const outcomes = `<article><h2>Finales por apertura</h2>
    ${line('Ejercicios',ratio(sum(rows.filter(r => r.event === 'exercise_complete')),exercises))}
    ${line('Historias',ratio(sum(history.filter(r => r.event === 'story_read')),stories))}
    <p>Relación entre totales del periodo. Una actividad puede acabar otro día y hay ejercicios sin registro de final. No equivale al porcentaje de personas que abandonan.</p></article>`;
  return { rows, html: '<section class="grid insights">' + periods + comparison + time + returns + funnel + outcomes + '</section>' };
}
