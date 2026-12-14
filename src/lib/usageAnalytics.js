// v3 requiere una decisión nueva para contar sesiones y retornos.
const key = 'hanyupath.analytics-consent.v3';
const stateKey = 'hanyupath.usage-periods.v3';
const prefix = 'hanyupath.outbox.v3.';
const endpoint = import.meta.env.VITE_USAGE_ENDPOINT;
const listeners = new Set();
const madrid = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid' });
const dayMs = 86400000;
let enabled = false;
let started = false;
let sending = false;
let flushAgain = false;
let retryAt = 0;
let learning = false;
let lastInput = 0;
let lastTick = 0;
let seconds = 0;
let opened = false;

try { enabled = localStorage.getItem(key) === 'yes'; } catch { /* Optional */ }

export const getUsageConsent = () => enabled;
export function subscribeUsageConsent(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function queued() {
  return Object.keys(localStorage).filter(k => k.startsWith(prefix)).sort();
}

// Los identificadores de cola nunca salen del navegador.
function enqueue(event, id, day, value = 1) {
  const keys = queued();
  if (keys.length >= 250) localStorage.removeItem(keys[0]);
  localStorage.setItem(prefix + Date.now() + '.' + crypto.randomUUID(),
    JSON.stringify({ event, id: String(id), day, value }));
}

async function drain() {
  for (const k of queued()) {
    if (!enabled || localStorage.getItem(key) !== 'yes' || !navigator.onLine) break;
    const body = localStorage.getItem(k);
    if (!body) continue;
    if (Date.now() - Number(k.slice(prefix.length).split('.')[0]) > 7 * dayMs) {
      localStorage.removeItem(k);
      continue;
    }
    const response = await fetch(endpoint, {
      method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer',
      keepalive: true, body, signal: AbortSignal.timeout(10000),
    });
    if (response.status === 204 || [400, 413, 415].includes(response.status)) {
      localStorage.removeItem(k);
    } else {
      retryAt = Date.now() + 60000;
      break;
    }
  }
}

async function flush() {
  if (!enabled || !endpoint || Date.now() < retryAt || !navigator.onLine) return;
  // A drain processes a snapshot. Events added while awaiting fetch need another pass.
  if (sending) { flushAgain = true; return; }
  flushAgain = false;
  sending = true;
  try {
    if (navigator.locks) await navigator.locks.request(prefix, drain);
    else await drain();
  } catch { retryAt = Date.now() + 15000; }
  finally {
    sending = false;
    if (flushAgain) void flush();
  }
}

function record(event, id, value = 1) {
  if (!enabled || !endpoint) return;
  try {
    if (localStorage.getItem(key) !== 'yes') return;
    const now = Date.now();
    const day = madrid.format(now);
    const date = new Date(day);
    const week = new Date(+date - ((date.getUTCDay() + 6) % 7) * dayMs).toISOString().slice(0,10);
    const state = JSON.parse(localStorage.getItem(stateKey) || '{}');
    if (!state.first) {
      state.first = day;
      enqueue('audience', 'first', day);
    }
    if (state.day !== day) {
      const age = (+date - Date.parse(state.first)) / dayMs;
      if (age === 1 || age === 7) enqueue('audience', 'return-' + age, day);
    }
    for (const [period, stamp] of Object.entries({ day, week, month: day.slice(0,7) })) {
      if (state[period] !== stamp) enqueue('audience', period, day);
      state[period] = stamp;
    }
    if (learning && (!state.lastStudy || now - state.lastStudy >= 1800000 || state.studyDay !== day)) {
      enqueue('study', 'session', day);
    }
    if (learning) {
      state.lastStudy = now;
      state.studyDay = day;
    }
    // Primer recorrido en el día de incorporación, sin enlazar navegadores.
    if (day === state.first && event === 'exercise_open' && !state.started) {
      state.started = true;
      enqueue('milestone', 'started', day);
    }
    if (day === state.first && event === 'exercise_complete' && state.started && !state.finished) {
      state.finished = true;
      enqueue('milestone', 'finished', day);
    }
    if (event) enqueue(event, id, day, value);
    localStorage.setItem(stateKey, JSON.stringify(state));
    void flush();
  } catch { /* No bloquear el aprendizaje por almacenamiento restringido. */ }
}

function tick(force = false) {
  if (!enabled || !endpoint) return;
  const now = Date.now();
  if (learning && lastTick) {
    seconds += Math.max(0, Math.min(now, lastInput + 60000, lastTick + 15000) - lastTick) / 1000;
  }
  lastTick = document.hidden ? 0 : now;
  if (seconds >= 30 || (force && seconds >= 1)) {
    record('study', 'seconds', Math.floor(seconds));
    seconds %= 1;
  }
}

export function setStudyScreen(active) {
  if (learning === active) return;
  tick(true);
  learning = active;
  if (active && !document.hidden) {
    lastInput = lastTick = Date.now();
    record();
  }
}

function openApp() {
  if (!enabled || document.hidden || opened) return;
  opened = true;
  lastInput = lastTick = Date.now();
  record('app_open', 'app');
}

function applyConsent(value) {
  enabled = value;
  if (enabled) openApp();
  else {
    opened = false;
    recent.clear();
    seconds = lastTick = retryAt = 0;
    try {
      localStorage.removeItem(stateKey);
      for (const k of queued()) localStorage.removeItem(k);
    } catch { /* Storage unavailable */ }
  }
  listeners.forEach(listener => listener());
}

export function setUsageConsent(value) {
  try { localStorage.setItem(key, value ? 'yes' : 'no'); }
  catch { value = false; }
  applyConsent(value);
}

export function startUsageAnalytics() {
  if (started) return;
  started = true;
  window.addEventListener('storage', e => {
    if (e.key === key || e.key === null) applyConsent(e.newValue === 'yes');
  });
  if (!endpoint) return;
  openApp();
  window.addEventListener('online', () => { retryAt = 0; void flush(); });
  for (const name of ['pointerdown','keydown','scroll']) {
    window.addEventListener(name, () => {
      if (!enabled || document.hidden) return;
      tick();
      lastInput = Date.now();
    }, { passive: true, capture: true });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { tick(true); opened = false; }
    else openApp();
  });
  window.setInterval(() => {
    if (!document.hidden && enabled) { tick(); void flush(); }
  }, 10000);
}

// Evitar el doble montaje de React sin eliminar repeticiones posteriores.
const recent = new Map();
function track(event, id) {
  if (!enabled || !endpoint) return;
  const marker = event + ':' + id;
  const now = Date.now();
  if (now - (recent.get(marker) || 0) < 500) return;
  recent.set(marker, now);
  record(event, id);
}

export const trackLessonStart = id => track('lesson_start', id);
export const trackExamAnswer = id => track('lesson_answer', id);
export const trackExamPass = id => track('lesson_pass', id);
export const trackLessonComplete = id => track('lesson_complete', id);
export const trackAmazonClick = id => track('book_amazon_click', id);
export const trackBookSample = id => track('book_sample_open', id);
export const trackDictionaryOpen = () => track('dictionary_open', 'dictionary');
export const trackStoryOpen = id => track('story_open', id);
export const trackExerciseOpen = id => track('exercise_open', id);
export const trackDictionarySearch = () => track('dictionary_search', 'dictionary');
export const trackDictionaryEntry = () => track('dictionary_entry_open', 'dictionary');
export const trackStoryHalfway = id => track('story_halfway', id);
export const trackStoryRead = id => track('story_read', id);
export const trackExerciseComplete = id => track('exercise_complete', id);
