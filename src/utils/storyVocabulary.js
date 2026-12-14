import { markWordSeen } from './progress.js';

// A word can occur in several lessons with different meanings, e.g. 过.
export function markStoryVocabInLessons(story, progress, characters) {
  if (!story?.vocabularioObjetivo?.length || !characters?.length) return progress;
  let updated = progress;
  for (const word of story.vocabularioObjetivo) {
    const matches = characters.filter(c => c.char === word);
    const lesson = matches.find(c => c.lesson === story.tema)?.lesson ?? matches[0]?.lesson ?? story.tema;
    if (!lesson) continue;
    const key = 'lesson_' + lesson;
    updated = markWordSeen({ ...updated, [key]: { ...updated[key] } }, lesson, word);
  }
  return updated;
}
