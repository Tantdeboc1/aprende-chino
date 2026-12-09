const categories = {
  lesson_start: /^[1-9]\d?$/,
  lesson_complete: /^[1-9]\d?$/,
  book_amazon_click: /^(maps|hanzi-[123]|word-search-[12])-(es|en)$/,
  book_sample_open: /^(maps|hanzi-[123]|word-search-[12])-(es|en)$/,
  dictionary_open: /^dictionary$/,
  dictionary_search: /^dictionary$/,
  dictionary_entry_open: /^dictionary$/,
  story_open: /^t[1-8]-h[12]$/,
  story_halfway: /^t[1-8]-h[12]$/,
  story_read: /^t[1-8]-h[12]$/,
  exercise_open: /^[a-z][a-z0-9-]{0,39}$/,
  exercise_complete: /^[a-z][a-z0-9-]{0,39}$/,
};

const dateFormat = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid' });
const escapeHtml = value => String(value).replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

async function authorized(request, password) {
  if (!password) return false;
  const encoder = new TextEncoder();
  const actual = encoder.encode(request.headers.get('Authorization') || '');
  const expected = encoder.encode('Basic ' + btoa('hanyupath:' + password));
  const [a, b] = await Promise.all([
    crypto.subtle.digest('SHA-256', actual),
    crypto.subtle.digest('SHA-256', expected),
  ]);
  return crypto.subtle.timingSafeEqual(a, b);
}

async function dashboard(request, env) {
  if (!env.DASHBOARD_PASSWORD) return new Response('Panel sin configurar', { status: 503 });
  if (!(await authorized(request, env.DASHBOARD_PASSWORD))) {
    return new Response('Acceso privado', {
      status: 401,
      headers: { 'WWW-Authenticate': 'Basic realm="HanyuPath"', 'Cache-Control': 'no-store' },
    });
  }

  const { results } = await env.DB.prepare(
    "SELECT day, event, item, total FROM daily_usage WHERE day >= date(?, '-29 days') ORDER BY day DESC, event, total DESC"
  ).bind(dateFormat.format(new Date())).all();
  const rows = results.map(row => '<tr>' +
    [row.day, row.event, row.item, row.total].map(cell => '<td>' + escapeHtml(cell) + '</td>').join('') +
    '</tr>').join('');
  return new Response(`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Estadísticas de HanyuPath</title>
<style>body{font:1rem system-ui;max-width:65rem;margin:2rem auto;padding:0 1rem;color:#172e25}table{border-collapse:collapse;width:100%}td,th{text-align:left;padding:.6rem;border-bottom:1px solid #ccc}th:last-child,td:last-child{text-align:right}</style>
<h1>Estadísticas de HanyuPath</h1><p>Últimos 30 días · Hora de Madrid</p>
<table><thead><tr><th>Día</th><th>Evento</th><th>Actividad</th><th>Recuento</th></tr></thead><tbody>${rows || '<tr><td colspan="4">Todavía no hay datos</td></tr>'}</tbody></table></html>`, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'",
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/' && request.method === 'GET') return dashboard(request, env);
    if (pathname !== '/events' || request.method !== 'POST') return new Response(null, { status: 404 });

    const origin = request.headers.get('Origin');
    if (!origin || !env.APP_ORIGINS.split(',').includes(origin)) return new Response(null, { status: 403 });
    if (!request.headers.get('Content-Type')?.startsWith('text/plain')) return new Response(null, { status: 415 });

    const reader = request.body?.getReader();
    if (!reader) return new Response(null, { status: 400 });
    const decoder = new TextDecoder();
    let body = '';
    let bytes = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 160) {
        await reader.cancel();
        return new Response(null, { status: 413 });
      }
      body += decoder.decode(value, { stream: true });
    }
    let payload;
    try { payload = JSON.parse(body + decoder.decode()); } catch { return new Response(null, { status: 400 }); }
    const { event, id } = payload ?? {};
    if (typeof event !== 'string' || typeof id !== 'string' ||
        !Object.hasOwn(categories, event) || !categories[event].test(id)) return new Response(null, { status: 400 });

    // Limit writes from a single client without persisting its address in D1.
    const { success } = await env.EVENT_LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') || 'unknown' });
    if (!success) return new Response(null, { status: 429 });
    await env.DB.prepare(
      'INSERT INTO daily_usage (day, event, item, total) VALUES (?, ?, ?, 1) ' +
      'ON CONFLICT(day, event, item) DO UPDATE SET total = total + 1'
    ).bind(dateFormat.format(new Date()), event, id).run();
    return new Response(null, { status: 204 });
  },
};
