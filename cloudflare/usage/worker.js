import { renderDashboard } from './dashboard.js';

const categories = {
  app_open: /^app$/,
  audience: /^(day|week|month|first|return-1|return-7)$/,
  study: /^(session|seconds)$/,
  milestone: /^(started|finished)$/,
  lesson_start: /^[1-9]\d?$/,
  lesson_answer: /^(?:[1-9]|10)$/,
  lesson_pass: /^(?:[1-9]|10)$/,
  lesson_complete: /^[1-9]\d?$/,
  book_amazon_click: /^(maps|hanzi-[123]|word-search-[12])-(es|en)$/,
  book_sample_open: /^(maps|hanzi-[123]|word-search-[12])-(es|en)$/,
  dictionary_open: /^dictionary$/,
  dictionary_search: /^dictionary$/,
  dictionary_entry_open: /^dictionary$/,
  story_open: /^t(?:[1-9]|10)-h[12]$/,
  story_halfway: /^t(?:[1-9]|10)-h[12]$/,
  story_read: /^t(?:[1-9]|10)-h[12]$/,
  exercise_open: /^[a-z][a-z0-9-]{0,39}$/,
  exercise_complete: /^[a-z][a-z0-9-]{0,39}$/,
};

const dateFormat = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid' });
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

  const today = dateFormat.format(new Date());
  const period = new URL(request.url).searchParams.get('dias');
  const days = period === '7' || period === '1' ? Number(period) : 30;
  const { results } = await env.DB.prepare(
    "SELECT day, event, item, total FROM daily_usage WHERE day BETWEEN date(?, ?) AND ? ORDER BY day DESC, event, total DESC"
  ).bind(today, '-37 days', today).all();
  return new Response(renderDashboard(results, today, days), {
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

    const reply = status => new Response(null, {
      status, headers: { 'Access-Control-Allow-Origin': origin, 'Vary': 'Origin' },
    });
    const reader = request.body?.getReader();
    if (!reader) return reply(400);
    const decoder = new TextDecoder();
    let body = '';
    let bytes = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 160) {
        await reader.cancel();
        return reply(413);
      }
      body += decoder.decode(value, { stream: true });
    }
    let payload;
    try { payload = JSON.parse(body + decoder.decode()); } catch { return reply(400); }
    const { event, id } = payload ?? {};
    if (typeof event !== 'string' || typeof id !== 'string' ||
        !Object.hasOwn(categories, event) || !categories[event].test(id)) return reply(400);

    const today = dateFormat.format(new Date());
    const { day = today, value = 1 } = payload;
    const age = (Date.parse(today) - Date.parse(day)) / 86400000;
    if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
        !Number.isInteger(age) || age < 0 || age > 7 || new Date(day).toISOString().slice(0,10) !== day ||
        !Number.isInteger(value) || value < 1 || value > (event === 'study' && id === 'seconds' ? 60 : 1)) {
      return reply(400);
    }

    // Limit writes from a single client without persisting its address in D1.
    const { success } = await env.EVENT_LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') || 'unknown' });
    if (!success) return reply(429);
    await env.DB.prepare(
      'INSERT INTO daily_usage (day, event, item, total) VALUES (?, ?, ?, ?) ' +
      'ON CONFLICT(day, event, item) DO UPDATE SET total = total + excluded.total'
    ).bind(day, event, id, value).run();
    return reply(204);
  },
};
