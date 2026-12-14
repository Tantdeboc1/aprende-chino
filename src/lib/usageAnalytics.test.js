import { afterEach, expect, it, vi } from 'vitest';

async function setup() {
  localStorage.clear();
  vi.resetModules();
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-12-05T12:00:00Z'));
  vi.stubEnv('VITE_USAGE_ENDPOINT', 'https://metrics.invalid/events');
  vi.stubGlobal('fetch', vi.fn(async () => ({ status: 204 })));
  return import('./usageAnalytics.js');
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  localStorage.clear();
});

const messages = () => fetch.mock.calls.map(([, options]) => JSON.parse(options.body));
const pending = () => Object.keys(localStorage).filter(k => k.startsWith('hanyupath.outbox.'));

it('requires a new opt-in and clears unsent data on withdrawal', async () => {
  const app = await setup();
  app.trackLessonStart(1);
  expect(fetch).not.toHaveBeenCalled();
  fetch.mockRejectedValue(new Error('offline'));
  app.setUsageConsent(true);
  await vi.advanceTimersByTimeAsync(1);
  expect(pending().length).toBeGreaterThan(0);
  app.setUsageConsent(false);
  expect(pending()).toEqual([]);
  expect(localStorage.getItem('hanyupath.usage-periods.v3')).toBeNull();
});

it('counts repeated exercises, exact returns and only one first day per browser', async () => {
  const app = await setup();
  app.setUsageConsent(true);
  app.trackExerciseOpen('complete-sentence');
  app.trackExerciseOpen('complete-sentence');
  app.trackExerciseComplete('complete-sentence');
  await vi.advanceTimersByTimeAsync(1000);
  app.trackExerciseOpen('complete-sentence');
  for (const d of [6,12]) {
    vi.setSystemTime(new Date('2026-12-' + String(d).padStart(2,'0') + 'T12:00:00Z'));
    app.trackLessonStart(1);
    await vi.advanceTimersByTimeAsync(1000);
  }
  const ids = messages().map(e => e.id);
  expect(ids.filter(id => id === 'first')).toHaveLength(1);
  expect(ids.filter(id => id === 'day')).toHaveLength(3);
  expect(ids.filter(id => id === 'week')).toHaveLength(2);
  expect(ids.filter(id => id === 'month')).toHaveLength(1);
  expect(ids).toEqual(expect.arrayContaining(['started','finished','return-1','return-7']));
  expect(messages().filter(e => e.event === 'exercise_open')).toHaveLength(2);
});

it('resends a failed event with its original day and stops after acknowledgement', async () => {
  const app = await setup();
  fetch.mockResolvedValueOnce({ status: 429 });
  app.setUsageConsent(true);
  await vi.advanceTimersByTimeAsync(5);
  expect(pending()).toHaveLength(5);
  vi.setSystemTime(new Date('2026-12-06T12:00:00Z'));
  app.trackLessonStart(2);
  await vi.advanceTimersByTimeAsync(5);
  expect(messages()[1].day).toBe('2026-12-05');
  expect(pending()).toHaveLength(0);
  expect(messages().at(-1).day).toBe('2026-12-06');
});

it('counts visible study time and pauses after a minute of inactivity', async () => {
  const app = await setup();
  app.startUsageAnalytics();
  app.setUsageConsent(true);
  app.setStudyScreen(true);
  await vi.advanceTimersByTimeAsync(120000);
  expect(messages().filter(e=>e.id==='session')).toHaveLength(1);
  expect(messages().filter(e=>e.id==='seconds').reduce((n,e)=>n+e.value,0)).toBe(60);
  app.setUsageConsent(false);
});

it('separates first exam answer, completion and passing without sending the score', async () => {
  const app = await setup();
  app.setUsageConsent(true);
  app.trackExamAnswer(10);
  app.trackLessonComplete(10);
  app.trackExamPass(10);
  await vi.advanceTimersByTimeAsync(30);
  const lesson = messages().filter(e => e.id === '10');
  expect(lesson.map(e => e.event).sort()).toEqual(['lesson_answer','lesson_complete','lesson_pass']);
  expect(lesson.every(e=>e.value === 1)).toBe(true);
  app.setUsageConsent(false);
});

it('profiles ten minutes of consented study without personal answers', async () => {
  const app = await setup();
  app.startUsageAnalytics();
  app.setUsageConsent(true);
  app.setStudyScreen(true);
  app.trackLessonStart(9);
  app.trackExamAnswer(9);
  for (let n=0; n<60; n++) {
    window.dispatchEvent(new Event('pointerdown'));
    await vi.advanceTimersByTimeAsync(10000);
  }
  app.trackLessonComplete(9);
  app.trackExamPass(9);
  app.setStudyScreen(false);
  await vi.advanceTimersByTimeAsync(10);
  expect(messages().filter(e=>e.id==='seconds').reduce((n,e)=>n+e.value,0)).toBe(600);
  expect(pending()).toEqual([]);
  console.info('Usage model: requests, body bytes:',messages().length,fetch.mock.calls.reduce((sum,[,o])=>sum+o.body.length,0));
  app.setUsageConsent(false);
});
