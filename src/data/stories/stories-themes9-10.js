import { conversations, gaps } from '../lessons9-10.js';
import { makeStory } from './stories-themes5-8.js';

export const stories9to10 = conversations.map(story => makeStory({
  ...story,
  id: 't' + story.tema + '-h' + story.historia,
  escenario: story.first === 1006 ? 'casa' : 'campus',
  personajes: ['ma-ke', 'xiao-min'],
  lines: story.lines.map(([speaker, p]) => [speaker === 'A' ? 'ma-ke' : 'xiao-min', p.id]),
  answer: story.options[0],
  distractors: story.options.slice(1),
  blanks: gaps,
}));
