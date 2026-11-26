import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@/i18n';
import DialogueBox from './DialogueBox.jsx';

beforeEach(() => { window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} }); });
afterEach(cleanup);

it('explains and pronounces words supplied by the app dictionary', async () => {
  const speak = vi.fn();
  const advance = vi.fn();
  render(<DialogueBox speakerName="晓敏" chino="图书馆在北边。" pinyin="Túshūguǎn zài běibiān." traduccion="La biblioteca está al norte." wordHelp vocabulary={[{ char: '图书馆', pinyin: 'túshūguǎn', meaning: 'biblioteca' }]} speak={speak} onAdvance={advance} />);
  const word = await screen.findByRole('button', { name: '图书馆' });
  fireEvent.click(word);
  expect(screen.getByRole('status').textContent).toContain('biblioteca');
  fireEvent.click(screen.getByRole('button', { name: /escuchar palabra|listen to word/i }));
  await waitFor(() => expect(speak).toHaveBeenCalledWith({ hanzi: '图书馆', pinyin: 'túshūguǎn' }, { category: 'pronunciation' }));
  expect(advance).not.toHaveBeenCalled();
});

it('keeps the dialogue and its aids hidden until the learner reveals each line', async () => {
  const speak = vi.fn().mockResolvedValue(undefined);
  const advance = vi.fn();
  const props = { speak, onAdvance: advance, listenFirst: true, dificultad: 'facil' };
  const { rerender } = render(<DialogueBox key="first" {...props} chino="你好" pinyin="nǐ hǎo" traduccion="Hello" />);

  expect(screen.queryByText('你好')).toBeNull();
  expect(screen.queryByText('nǐ hǎo')).toBeNull();
  expect(screen.queryByRole('button', { name: /show translation/i })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Listen to the line' }));
  await waitFor(() => expect(speak).toHaveBeenCalledWith({ hanzi: '你好', pinyin: 'nǐ hǎo' }, { category: 'pronunciation' }));
  expect(screen.queryByText('你好')).toBeNull();

  fireEvent.click(screen.getByRole('button', { name: 'Show text' }));
  expect(screen.getByText('你好')).toBeTruthy();
  expect(screen.getByText('nǐ hǎo')).toBeTruthy();
  expect(advance).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText('你好'));
  expect(advance).toHaveBeenCalledOnce();

  rerender(<DialogueBox key="second" {...props} chino="再见" pinyin="zàijiàn" traduccion="Goodbye" />);
  expect(screen.queryByText('再见')).toBeNull();
  expect(screen.getByRole('button', { name: 'Show text' })).toBeTruthy();
});
