import { timingSafeEqual } from 'node:crypto';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderDashboard } from './dashboard.js';
import worker from './worker.js';

// Cloudflare exposes this Node primitive on SubtleCrypto.
crypto.subtle.timingSafeEqual ??= timingSafeEqual;

test('private dashboard requires authorization before reading data', async () => {
  const request = new Request('https://example.org/');
  assert.equal((await worker.fetch(request, {})).status, 503);
  assert.equal((await worker.fetch(request, { DASHBOARD_PASSWORD: 'test' })).status, 401);
});

test('Spanish summary counts actions across days and escapes content', () => {
  const html = renderDashboard([
    { day: '2026-12-09', event: 'exercise_open', item: 'complete-sentence', total: 2 },
    { day: '2026-12-10', event: 'exercise_open', item: 'complete-sentence', total: 1 },
    { day: '2026-12-10', event: 'exercise_complete', item: 'complete-sentence', total: 1 },
    { day: '2026-12-10', event: 'story_read', item: '<script>', total: 1 },
  ], '2026-12-12', 7);
  assert.match(html, /Interacciones<strong>5/);
  assert.match(html, /Días con actividad<strong>2/);
  assert.match(html, /Completa la frase<\/span><b>3/);
  assert.doesNotMatch(html, /<script>/);
  assert.equal(html.match(/class="column"/g).length, 7);
});

test('empty period and year boundary', () => {
  assert.match(renderDashboard([], '2026-01-01', 1), /Sin interacciones/);
  const html = renderDashboard([{day:'2025-12-31',event:'lesson_start',item:'6',total:1}], '2026-01-01', 30);
  assert.match(html, /Lección 6/);
  assert.equal(html.match(/class="column"/g).length, 30);
});

test('authorized time filters are bounded and access only the aggregate table', async () => {
  for (const [days, offset] of [['1','0 days'],['7','-6 days'],['30','-29 days'],['bad','-29 days']]) {
    const request = new Request('https://example.org/?dias=' + days, {
      headers: { Authorization: 'Basic ' + btoa('hanyupath:test') },
    });
    const DB = { prepare(sql) {
      assert.match(sql, /^SELECT .* FROM daily_usage /);
      return { bind(start, delta, end) {
        assert.equal(delta, '-37 days');
        assert.equal(start, end);
        return { all: async () => ({results: []}) };
      }};
    }};
    const response = await worker.fetch(request, { DASHBOARD_PASSWORD: 'test', DB });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('Cache-Control'), 'no-store');
    assert.match(await response.text(), new RegExp('dias=' + (1 - parseInt(offset)) + '" aria-current'));
  }
});

test('retention matches mature cohorts only and does not add seconds to interactions', () => {
  const rows = [
    ['2026-12-01','audience','first',4],
    ['2026-12-07','audience','first',2],
    ['2026-12-08','audience','return-1',1],
    ['2026-12-08','audience','return-7',1],
    ['2026-12-09','audience','return-1',2],
    ['2026-12-09','study','session',2],
    ['2026-12-09','study','seconds',150],
    ['2026-12-09','exercise_open','complete-sentence',3],
  ].map(([day,event,item,total]) => ({day,event,item,total}));
  const html = renderDashboard(rows,'2026-12-09',7);
  assert.match(html,/Interacciones<strong>3/);
  assert.match(html,/50 % · 1\/2/);
  assert.match(html,/25 % · 1\/4/);
  assert.match(html,/1 min 15 s/);
  assert.doesNotMatch(html,/return-1|return-7|seconds/);
});

test('legacy events and queued seconds use the same aggregate table with explicit CORS', async () => {
  const origin = 'https://tantdeboc1.github.io';
  const writes = [];
  const env = {
    APP_ORIGINS: origin, EVENT_LIMIT: { limit: async () => ({ success:true }) },
    DB: { prepare: () => ({ bind: (...args) => ({ run: async () => writes.push(args) }) }) },
  };
  const send = (payload, site = origin) => worker.fetch(new Request('https://example.org/events', {
    method: 'POST', headers: { Origin: site }, body: JSON.stringify(payload),
  }), env);
  const old = await send({event:'lesson_start',id:'6'});
  assert.equal(old.status,204);
  assert.equal(old.headers.get('Access-Control-Allow-Origin'),origin);
  const yesterday = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(Date.now()-86400000);
  const data = {event:'study',id:'seconds',day:yesterday,value:30};
  assert.equal((await send(data)).status,204);
  assert.equal((await send({...data,value:61})).status,400);
  assert.equal((await send({...data,day:'2020-01-01'})).status,400);
  assert.equal((await send({...data,event:'app_open',id:'app'})).status,400);
  assert.equal((await send(data,'https://example.org')).status,403);
  assert.deepEqual(writes[1],[yesterday,'study','seconds',30]);
  assert.equal(writes.length,2);
  for (const event of ['lesson_answer', 'lesson_complete', 'lesson_pass']) {
    assert.equal((await send({event,id:'10'})).status,204);
    assert.deepEqual(writes.at(-1).slice(1),[event,'10',1]);
  }
  assert.equal((await send({event:'lesson_pass',id:'11'})).status,400);
  const html = renderDashboard(writes.slice(2).map(([day,event,item,total])=>({day,event,item,total})),writes.at(-1)[0],7);
  assert.match(html,/Exámenes aprobados/);
  assert.match(html,/Lección 10/);
});

test('shows daily trends separately and keeps prior week events out of current totals', () => {
  const html = renderDashboard([
    { day:'2026-12-01',event:'exercise_open',item:'review',total:3 },
    { day:'2026-12-08',event:'exercise_open',item:'review',total:6 },
    { day:'2026-12-08',event:'app_open',item:'app',total:17 },
    { day:'2026-12-08',event:'audience',item:'day',total:3 },
    { day:'2026-12-08',event:'study',item:'session',total:8 },
  ], '2026-12-09', 7);
  assert.match(html,/Interacciones<strong>6/);
  assert.match(html,/\+100 %/);
  assert.match(html,/Aperturas de la app por día/);
  assert.match(html,/Navegadores activos por día/);
  assert.match(html,/Sesiones de estudio por día/);
});
