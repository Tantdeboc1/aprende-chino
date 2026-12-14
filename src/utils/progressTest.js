import { shuffle } from './arrayUtils.js';

export const skills = ['vocabulary', 'grammar', 'reading', 'listening'];

// Stable indices let a new round revisit mistakes without storing text or recordings.
export function bankFor(lessons, words, grammar, readings) {
  const bank = [];
  for (const lesson of lessons) {
    const add = (skill, index, prompt, options, correct) => {
      if (!prompt || !options?.[correct] || new Set(options).size !== options.length) return;
      bank.push({ lesson, skill, index, prompt, options: shuffle([...options]), answer: options[correct] });
    };
    const pool = words.filter(w => w.lesson === lesson && !w.isSupplementary);
    pool.forEach((w, index) => {
      const wrong = shuffle([...new Set(pool.filter(x => x.char !== w.char && x.pinyin !== w.pinyin && x.meaning !== w.meaning).map(x => x.meaning))]).slice(0,3);
      if (wrong.length !== 3) return;
      for (const skill of ['vocabulary','listening']) add(skill, index, w.char, [w.meaning,...wrong], 0);
    });
    grammar[lesson]?.patterns.flatMap(p => p.practice?.questions || []).forEach((q,i) =>
      add('grammar', i, q.prompt, q.options, q.answerIndex));
    readings.filter(r => r.tema === lesson).forEach((r,j) => r.preguntas.forEach((q,i) =>
      add('reading', j*100+i, r.hanzi + '\n\n' + q.pregunta, q.opciones, q.correcta)));
  }
  return bank;
}

const key = q => [q.skill,q.lesson,q.index].join(':');
export function makeRound(bank, previous = []) {
  const errors = new Set(previous.filter(a => a.ok === false).map(key));
  const lessons = [...new Set(bank.map(q => q.lesson))];
  const round = [];
  for (const skill of skills) {
    // At least two per skill for a single topic and one per topic for large selections.
    for (let i=0; i<Math.max(2,lessons.length); i++) {
      const lesson = lessons[i%lessons.length];
      const choices = shuffle(bank.filter(q => q.lesson === lesson && q.skill === skill && !round.includes(q)));
      const q = choices.find(x => errors.has(key(x))) || choices.find(x =>
        !round.some(y => y.prompt === x.prompt)) || choices[0];
      if (q) round.push(q);
    }
  }
  return shuffle(round);
}

export function results(answers) {
  const measured = answers.filter(a => a.ok !== null);
  const correct = measured.filter(a => a.ok).length;
  const breakdown = skills.map(skill => {
    const items = measured.filter(a => a.skill === skill);
    const hits = items.filter(a=>a.ok).length;
    return { skill, hits, total: items.length, pct: items.length ? Math.round(100*hits/items.length) : null };
  });
  const weak = breakdown.filter(x => x.total && x.hits < x.total).sort((a,b)=>a.pct-b.pct)[0];
  return { correct, total: measured.length, score: measured.length ? Math.round(100*correct/measured.length) : null, breakdown, weak };
}

export function reinforcement(bank, answers) {
  const { weak } = results(answers);
  if (!weak) return [];
  const failed = new Set(answers.filter(x => x.ok === false).map(key));
  const missed = bank.filter(q => failed.has(key(q)));
  const extra = shuffle(bank.filter(q => !failed.has(key(q)) && q.skill === weak.skill &&
    missed.some(x => x.lesson === q.lesson && x.skill === weak.skill)));
  return shuffle([...missed,...extra.slice(0,3)]);
}

// History is newest first. An omitted question never clears a previous mistake.
export function priorAnswers(history, base) {
  if (!base) return [];
  const updated = new Map(base.answers.map(a=>[key(a),a]));
  for (const session of [...history].reverse()) {
    if (session.parentId !== base.id) continue;
    for (const a of session.answers) if (a.ok !== null) updated.set(key(a),a);
  }
  return [...updated.values()];
}
