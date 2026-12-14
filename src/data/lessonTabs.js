export function defaultLessonTab(lesson) {
  return /^(?:[1-9]|10)$/.test(String(lesson)) ? 'intro' : 'study';
}
