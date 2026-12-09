const key = 'hanyupath.analytics-consent.v2';
const endpoint = import.meta.env.VITE_USAGE_ENDPOINT;
const listeners = new Set();
const seen = new Set();
let enabled = false;

try { enabled = localStorage.getItem(key) === 'yes'; } catch { /* Optional storage. */ }

function applyConsent(value) {
  enabled = value;
  listeners.forEach(listener => listener());
}

export function startUsageAnalytics() {
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) applyConsent(event.newValue === 'yes');
  });
}

export const getUsageConsent = () => enabled;
export function subscribeUsageConsent(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setUsageConsent(value) {
  try { localStorage.setItem(key, value ? 'yes' : 'no'); } catch { /* The current page honors the choice. */ }
  applyConsent(value);
}

function track(event, id, oncePerTab = false) {
  if (!enabled || !endpoint) return;
  const marker = 'hanyupath.usage.' + event + '.' + id;
  if (oncePerTab) {
    if (seen.has(marker)) return;
    try { if (sessionStorage.getItem(marker)) return; } catch { /* Use memory. */ }
    seen.add(marker);
    try { sessionStorage.setItem(marker, '1'); } catch { /* Use memory. */ }
  }

  void fetch(endpoint, {
    method: 'POST',
    mode: 'no-cors',
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    keepalive: true,
    body: JSON.stringify({ event, id: String(id) }),
  }).catch(() => {});
}

export const trackLessonStart = id => track('lesson_start', id, true);
export const trackLessonComplete = id => track('lesson_complete', id, true);
export const trackAmazonClick = id => track('book_amazon_click', id);
export const trackBookSample = id => track('book_sample_open', id);

export const trackDictionaryOpen = () => track('dictionary_open', 'dictionary', true);
export const trackStoryOpen = id => track('story_open', id, true);
export const trackExerciseOpen = id => track('exercise_open', id, true);

export const trackDictionarySearch = () => track('dictionary_search', 'dictionary', true);
export const trackDictionaryEntry = () => track('dictionary_entry_open', 'dictionary', true);
export const trackStoryHalfway = id => track('story_halfway', id, true);
export const trackStoryRead = id => track('story_read', id, true);
export const trackExerciseComplete = id => track('exercise_complete', id, true);
