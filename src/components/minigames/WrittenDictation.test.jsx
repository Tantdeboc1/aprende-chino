import {it,expect} from 'vitest';
import {render,screen,fireEvent,cleanup} from '@testing-library/react';
import '@/i18n';
import {hanziDiff} from '../../utils/hanziDiff';
import WrittenDictation from './WrittenDictation';
it('aligns characters and ignores punctuation and spacing',()=>{
  expect(hanziDiff('我很好。',' 我 很好！')).toEqual([]);
  expect(hanziDiff('我很好','我好')[0]).toEqual({pos:2,type:'missing',value:'很'});
  expect(hanziDiff('我好','我很好')[0].type).toBe('extra');
  expect(hanziDiff('我好','我号')[0].value).toBe('号 → 好');
});
it('keeps composition private until a separate Enter',()=>{
  render(<WrittenDictation/>);
  fireEvent.click(screen.getAllByRole('button')[1]);
  const input=screen.getByRole('textbox');
  fireEvent.compositionStart(input);
  fireEvent.change(input,{target:{value:'你'}});
  fireEvent.keyDown(input,{key:'Enter'});
  fireEvent.compositionEnd(input);
  fireEvent.keyDown(input,{key:'Enter',isComposing:true});
  expect(document.body.textContent).not.toContain('你最近怎么样');
  fireEvent.keyDown(input,{key:'Enter'});
  expect(screen.getByRole('status').textContent).toContain('你最近怎么样');
  cleanup();
});
