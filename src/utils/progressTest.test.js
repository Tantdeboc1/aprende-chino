import {it,expect} from 'vitest';
import {priorAnswers,bankFor, makeRound, results, reinforcement, skills} from './progressTest.js';
import {recordSkillSession,loadSkillSessions,summarizeSkill} from './skillProgress.js';
import book from '../../public/data/libro-data.json';
import grammar from '../data/grammar/es.js';
import reading from '../data/reading/es.js';

const words = book.lessons.flatMap(l=>l.words.map(w=>({...w,lesson:l.lesson})));
it('covers every selected lesson in each skill and does not add other topics',()=>{
  for (const topics of [[9],[2,10],book.lessons.map(l=>l.lesson)]) {
    const round=makeRound(bankFor(topics,words,grammar,reading));
    expect(round).toHaveLength(4*Math.max(2,topics.length));
    for (const skill of skills) expect(new Set(round.filter(q=>q.skill===skill).map(q=>q.lesson))).toEqual(new Set(topics));
    for (const q of round) expect(q.options.filter(v=>v===q.answer)).toHaveLength(1);
  }
});
it('omits unavailable audio and prioritizes previous errors with transfer questions',()=>{
  const bank=bankFor([10],words,grammar,reading);
  const answers=makeRound(bank).map(({skill,index,lesson})=>({skill,index,lesson,ok:skill==='listening'?null:skill!=='grammar'}));
  expect(results(answers)).toMatchObject({total:6,correct:4,score:67,weak:{skill:'grammar'}});
  const retry=reinforcement(bank,answers);
  expect(retry).toHaveLength(5);
  for(const a of answers.filter(x=>x.ok===false)) expect(retry.some(x=>x.skill===a.skill&&x.index===a.index)).toBe(true);
  localStorage.clear();
  recordSkillSession({id:'trial',activity:'progress-test',total:6,correct:4,answers});
  const saved=loadSkillSessions();
  expect(saved[0].answers).toEqual(answers);
  expect(summarizeSkill('vocabulary',saved).correct).toBe(2);
  expect(summarizeSkill('listening',saved).total).toBe(0);
  expect(summarizeSkill('grammar',saved).pct).toBe(0);
});

it('applies only the matching reinforcement and ignores omitted audio',()=>{
  const a={lesson:10,skill:'listening',index:1,ok:false};
  const base={id:'full',answers:[a]};
  const retry=(parentId,ok)=>({parentId,answers:[{...a,ok}]});
  const history=[retry('other',true),retry('full',null),base];
  expect(priorAnswers(history,base)).toEqual([a]);
  history.unshift(retry('full',true));
  expect(results(priorAnswers(history,base)).weak).toBeUndefined();
  expect(reinforcement([a],priorAnswers(history,base))).toEqual([]);
});
