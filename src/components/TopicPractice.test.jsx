import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import TopicPractice from './TopicPractice.jsx';
import { setLearningPrefs } from '@/utils/learningPrefs.js';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ i18n: { language: 'en' }, t: key => key }) }));
vi.mock('@/components/ui/SpeakButton.jsx', () => ({ default: () => null }));

beforeEach(() => localStorage.clear());
afterEach(cleanup);

it('accepts Chinese punctuation in typed answers and retries only missed activities', () => {
  render(<TopicPractice lesson={1} />);
  const click = (name) => fireEvent.click(screen.getByRole('button', { name, exact: true }));
  const advance = () => click('Continue');
  const order = (...tokens) => {
    tokens.forEach(click);
    click('Check');
    advance();
  };
  const write = (value) => {
    fireEvent.change(screen.getByRole('textbox', { name: 'Write in Chinese' }), { target: { value } });
    click('Check');
    advance();
  };

  click('Start');
  click('Your name');
  advance();
  order('你', '好', '吗');
  click('我很好。');
  advance();
  click('They say goodbye');
  advance();
  click('不客气。');
  advance();
  click('再见！');
  advance();
  order('他', '好', '吗');
  fireEvent.click(screen.getByText('Write with character tiles'));
  click('你');
  click('你');
  click('Undo');
  click('好');
  expect(screen.getByRole('textbox', { name: 'Write in Chinese' }).value).toBe('你好');
  click('Check');
  advance();
  order('我', '很', '好');
  write('我不好。');
  order('你', '最近', '怎么样');
  write('我很好，谢谢！');
  expect(screen.getByText('Correct answers: 11/12')).toBeTruthy();
  click('Review mistakes (1)');
  click('How you are');
  advance();
  expect(screen.getByText('Correct answers: 1/1')).toBeTruthy();
  expect(screen.queryByRole('button', { name: /Review mistakes/ })).toBeNull();
});

it('practises asking for repetition and answering the repeated question in lesson 2', () => {
  render(<TopicPractice lesson={2} />);
  const click = name => fireEvent.click(screen.getByRole('button', { name, exact: true }));
  click('Start');
  click('Ana, Spain');
  click('Continue');
  click('叫');
  click('Continue');
  click('我不是中国人，我是西班牙人。');
  click('Continue');

  fireEvent.click(screen.getByText('Show transcript'));
  expect(screen.getByText(/对不起，我没听懂。请再说一遍。/)).toBeTruthy();
  click('To hear the question again');
  click('Continue');
  for (const token of ['你', '能', '说', '慢一点', '吗']) click(token);
  click('Check');
  click('Continue');
  click('我是西班牙人。');
  expect(screen.getByText('Correct!')).toBeTruthy();
});

it.each(['activity', 'always', 'tap'])('applies the %s pinyin setting to the listening transcript', preference => {
  setLearningPrefs({ pinyin: preference });
  render(<TopicPractice lesson={1} />);
  fireEvent.click(screen.getByRole('button', { name: 'Start' }));
  const transcript = screen.getByText('Show transcript');
  fireEvent.click(transcript);
  expect(transcript.parentElement.open).toBe(true);
  expect(screen.getByText('你好吗？')).toBeTruthy();

  if (preference === 'tap') {
    expect(screen.queryByText('Nǐ hǎo ma?')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'settings_reveal_pinyin' }));
    expect(transcript.parentElement.open).toBe(true);
  } else {
    expect(screen.queryByRole('button', { name: 'settings_reveal_pinyin' })).toBeNull();
  }
  expect(screen.getByText('Nǐ hǎo ma?').lang).toBe('zh-Latn-pinyin');
});
