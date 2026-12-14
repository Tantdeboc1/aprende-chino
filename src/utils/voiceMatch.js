import { scorePronunciation } from './pronunciationScore.js';

// Compare only hypotheses returned by the recognizer. Never infer tone accuracy.
export function matchVoice(expected, { transcript, alternatives = [] }) {
  const hypotheses = [...new Set([transcript, ...alternatives].filter(Boolean))].slice(0, 3);
  return (hypotheses.length ? hypotheses : ['']).map(text => scorePronunciation(expected, text))
    .reduce((best, item) => item.score > best.score ? item : best);
}
