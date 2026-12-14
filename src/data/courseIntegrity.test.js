import { it, expect } from 'vitest';
import book from '../../public/data/libro-data.json';
import grammar from './grammarData.js';
import culture from './culturalData.js';
import { READING_STORIES } from './readingStories.js';

it('covers every lesson and includes examples in the entire vocabulary', () => {
  expect(book.lessons.map(l => l.lesson)).toEqual([1,2,3,4,5,6,7,8,9,10]);
  for (const {lesson, words} of book.lessons) {
    expect(grammar[lesson].patterns.length).toBeGreaterThanOrEqual(5);
    expect(culture[lesson].length).toBeGreaterThanOrEqual(9);
    expect(READING_STORIES.filter(s => s.tema === lesson)).toHaveLength(2);
    for (const w of words) {
      expect(w.examples?.some(s => s.trim()), w.char).toBe(true);
      for (const field of [w.char, w.pinyin, w.meaning, ...['en','fr','it','pt','de'].map(k => w.meaningTr?.[k])])
        expect(field?.trim(), w.char).toBeTruthy();
    }
  }
});
