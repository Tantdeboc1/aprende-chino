import { describe, expect, it } from 'vitest';
import book from '../../public/data/libro-data.json';
import { STORIES } from './stories/index.js';
import { mangaPanelsFor } from '../components/stories/mangaPanels.js';
import { READING_STORIES } from './readingStories.js';
import { translationPhrases } from './translationPhrases.js';
import { topicWorkshop } from './topicWorkshop.js';
import { topicPractice } from './topicPractice.js';
import { introductionWorkshops } from './lessonIntroductions.js';
import { defaultLessonTab } from './lessonTabs.js';
import { getCandidates } from './pinyinDictionary.js';
import grammar from './grammarData.js';
import sentences from './completeSentenceData.js';

describe.each([9, 10])('Tema %i', lesson => {
  const { words } = book.lessons.find(item => item.lesson === lesson);
  const phrases = translationPhrases.filter(item => item.lesson === lesson);
  it('incluye todas las entradas y sus traducciones', () => {
    expect(words).toHaveLength(lesson === 9 ? 68 : 73);
    expect(words.filter(w => !w.isSupplementary)).toHaveLength(50);
    expect(phrases).toHaveLength(10);
    for (const lang of ['es', 'fr', 'it', 'pt', 'en', 'de']) {
      expect(words.every(w => lang === 'es' ? w.meaning : w.meaningTr[lang])).toBe(true);
      expect(phrases.every(p => p.translations[lang])).toBe(true);
    }
    expect(getCandidates(lesson === 9 ? 'ditie' : 'cidian').map(c => c.hanzi)).toContain(lesson === 9 ? '地铁' : '词典');
  });

  it('conecta la introducción con la gramática y los ejercicios', () => {
    expect(defaultLessonTab(lesson)).toBe('intro');
    expect(grammar[lesson].patterns).toHaveLength(5);
    expect(topicPractice[lesson]).toHaveLength(6);
    topicWorkshop[lesson].forEach(({ tasks: [task] }, i) => {
      const expected = introductionWorkshops[lesson].examples[i][0];
      expect(task.answers[0].map(index => task.tokens[index]).join('')).toBe(expected.slice(0, -1));
    });
    const exercises = sentences.filter(item => item.lesson === lesson);
    expect(exercises).toHaveLength(6);
    for (const item of exercises) {
      expect(phrases.map(p => p.hanzi)).toContain(item.sentence.replace('___', item.answer));
    }
  });

  it('incluye dos historias ilustradas con lectura y ejercicios', () => {
    const stories = STORIES.filter(s => s.tema === lesson);
    expect(stories).toHaveLength(2);
    for (const story of stories) {
      const panels = mangaPanelsFor(story.id);
      expect(panels).toHaveLength(story.escenas.length);
      expect(panels.every(Boolean)).toBe(true);
      expect(story.ejercicios.completar).toHaveLength(2);
      const reading = READING_STORIES.find(r => r.id === 'rc-t' + lesson + '-' + story.historia);
      for (const q of reading.cloze) expect(reading.hanzi).toContain(q.texto.replace('＿＿', q.opciones[q.correcta]));
    }
  });
});

import { markStoryVocabInLessons } from '../utils/storyVocabulary.js';
import culture from './culturalData.js';

const catalog = book.lessons.flatMap(l => l.words.map(w => ({ char: w.char, lesson: l.lesson })));
const languages = ['es', 'en', 'fr', 'de', 'it', 'pt'];

describe.each([9, 10])('Contenido ampliado del tema %i', lesson => {
  const stories = STORIES.filter(s => s.tema === lesson);
  const readings = READING_STORIES.filter(r => r.tema === lesson);
  const localized = value => {
    for (const lang of languages) expect(value[lang]?.trim()).toBeTruthy();
  };
  it('ofrece ejemplos y contrastes con una respuesta identificable', () => {
    for (const pattern of grammar[lesson].patterns) {
      localized(pattern.translation);
      localized(pattern.explanation);
      expect(pattern.examples).toHaveLength(3);
      expect(pattern.practice.questions).toHaveLength(2);
      pattern.examples.forEach(e => localized(e.translation));
      for (const q of pattern.practice.questions) {
        expect(new Set(q.options).size).toBe(3);
        expect(pattern.examples.find(e => e.zh === q.options[q.answerIndex]).translation).toEqual(q.prompt);
      }
    }
    expect(culture[lesson]).toHaveLength(9);
    for (const card of culture[lesson]) {
      localized(card.title);
      localized(card.content);
    }
    expect(topicPractice[lesson].some(q => q.tokens || q.forms)).toBe(true);
    for (const q of topicPractice[lesson]) {
      localized(q.prompt);
      localized(q.rule);
      if (q.options) expect(q.options[q.answer]).toBeTruthy();
    }
  });

  it('usa lecturas independientes y soluciones presentes en cada texto', () => {
    expect(readings).toHaveLength(2);
    for (const r of readings) {
      localized(r.traduccion);
      localized(r.tituloTr);
      expect(r.preguntas).toHaveLength(3);
      expect(r.vf).toHaveLength(3);
      expect(r.cloze).toHaveLength(3);
      for (const q of r.preguntas) {
        localized(q.pregunta);
        expect(q.opciones[q.correcta]).toBeTruthy();
      }
      for (const q of r.vf) localized(q.afirmacion);
      for (const scene of stories.flatMap(s => s.escenas)) expect(r.hanzi).not.toContain(scene.chino);
    }
  });

  it('acredita cada objetivo leído en su propio tema y conserva el progreso anterior', () => {
    for (const story of stories) {
      const prior = { ['lesson_' + lesson]: { test: { mastered: true } } };
      const after = markStoryVocabInLessons(story, prior, catalog);
      for (const word of story.vocabularioObjetivo) {
        expect(story.escenas.some(scene => scene.chino.includes(word)), word).toBe(true);
        expect(after['lesson_' + lesson][word]).toMatchObject({ seen: true, mastered: false });
      }
      expect(after['lesson_' + lesson].test.mastered).toBe(true);
      expect(Object.keys(prior['lesson_' + lesson])).toEqual(['test']);
    }
  });
});
