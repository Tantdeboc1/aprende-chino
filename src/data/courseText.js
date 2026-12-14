export const languages = ['es', 'en', 'fr', 'de', 'it', 'pt'];

export function tr(text) {
  const values = text.split('|');
  if (values.length !== languages.length || values.some(v => !v.trim())) {
    throw new Error('Missing course translation: ' + text);
  }
  return Object.fromEntries(languages.map((lang, i) => [lang, values[i]]));
}

export function example(line) {
  const [sentence, pinyin, ...values] = line.split('|');
  return { zh: sentence.replaceAll(' ', ''), pinyin, translation: tr(values.join('|')) };
}
