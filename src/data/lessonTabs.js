export function defaultLessonTab(lesson) {
  return /^[1-8]$/.test(String(lesson)) ? 'intro' : 'study';
}
