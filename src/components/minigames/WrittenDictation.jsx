import { useState,useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { tr } from '../../data/courseText';
import { loc } from '../../utils/loc';
import { clean, hanziDiff } from '../../utils/hanziDiff';
import { J } from '../../styles/tokens';
import SpeakButton from '../ui/SpeakButton';

const sets = [
  ['你最近怎么样？','我很好，谢谢。','老师好！'],
  ['你是哪国人？','你说汉语吗？','我也是学生。'],
  ['你家有几口人？','我没有哥哥。','我有两个弟弟。'],
  ['现在几点了？','我八点上课。','下午两点见面。'],
  ['祝你生日快乐！','你今年多大？','我们一起唱歌吧！'],
  ['请问图书馆在哪儿？','银行在超市旁边。','我家在医院对面。'],
  ['苹果多少钱一斤？','我想买一件衬衫。','一共多少钱？'],
  ['我头疼。','你应该多休息。','多喝水，多休息。'],
  ['我最喜欢秋天。','我们打车吧。','我想去滑雪。'],
  ['好久不见！','我去看外婆。','你在做什么？'],
];
const labels={
  write:tr('Escucha y escribe|Listen and write|Écoute et écris|Hören und schreiben|Ascolta e scrivi|Ouvir e escrever'),
  choose:tr('Escucha y elige|Listen and choose|Écoute et choisis|Hören und wählen|Ascolta e scegli|Ouvir e escolher'),
  prompt:tr('Escribe la frase en hanzi|Type the sentence in hanzi|Écris la phrase en hanzi|Satz in Hanzi eingeben|Scrivi la frase in hanzi|Escreve a frase em hanzi'),
  check:tr('Corregir|Check|Vérifier|Prüfen|Verifica|Verificar'),
  swap:tr('Confusión|Replace|Remplacer|Ersetzen|Sostituisci|Trocar'),
  missing:tr('Falta|Missing|Manque|Fehlt|Manca|Falta'),
  extra:tr('Sobra|Extra|En trop|Zu viel|In più|A mais'),
  retry:tr('Reintentar|Retry|Réessayer|Wiederholen|Riprova|Tentar novamente'),
  listen:tr('Escuchar frase|Play sentence|Écouter la phrase|Satz anhören|Ascolta la frase|Ouvir frase'),
};
const btn='rounded-xl p-3 border border-[var(--hair)] font-semibold';
export default function WrittenDictation({children,goBack}) {
  const {t,i18n}=useTranslation();
  const l=k=>loc(labels[k],i18n.language);
  const [active,toggle]=useState(false);
  const [topic,setTopic]=useState(0);
  const [index,setIndex]=useState(0);
  const [input,setInput]=useState('');
  const [result,setResult]=useState(null);
  const composing=useRef(false), field=useRef(null);
  const phrase=sets[topic][index];
  function reset() { setInput(''); setResult(null); composing.current=false; }
  function check() {
    if (!composing.current && clean(input).length) setResult(hanziDiff(phrase,input));
  }
  return <>
    <div className="flex justify-center gap-1 p-2 text-sm" style={{background:J.paper,color:J.ink}}>
      {[false,true].map(mode=><button key={String(mode)} className={btn} aria-pressed={mode===active}
        style={active===mode?{background:J.jade,color:J.onAccent}:{}}
        onClick={()=>toggle(mode)}>{l(mode?'write':'choose')}</button>)}
    </div>
    {!active ? children : <section className="mx-auto max-w-lg p-4 space-y-4 pb-28" style={{color:J.ink}}>
      <button onClick={goBack}>← {t('minigames_back_to_minigames')}</button>
      <div className="flex justify-between items-center">
        <select className={btn} style={{background:J.paperHi}} value={topic}
          aria-label={t('lesson_label')} onChange={e=>{setTopic(Number(e.target.value));setIndex(0);reset();}}>
          {sets.map((_,n)=><option key={n} value={n}>{t('exam_lesson_label',{num:n+1})}</option>)}
        </select>
        <span>{index+1}/3</span>
      </div>
      <div className="flex items-center justify-center gap-3 p-4 rounded-xl" style={{background:J.paperHi}}>
        <SpeakButton text={phrase} title={l('listen')} size="md"/>{l('listen')}
      </div>
      <label className="block">{l('prompt')}
        <input ref={field} className={btn+' w-full text-xl mt-2'} style={{background:J.paper}} value={input}
          lang="zh-CN" maxLength={80} autoComplete="off" onChange={e=>{setInput(e.target.value);setResult(null);}}
          onCompositionStart={()=>{composing.current=true;}} onCompositionEnd={()=>{composing.current=false;}}
          onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing && e.keyCode!==229 && !composing.current){e.preventDefault();check();}}}/>
      </label>
      {result===null ? <button className={btn+' w-full'} style={{background:J.jade,color:J.onAccent}} disabled={!clean(input).length} onClick={check}>{l('check')}</button>
      : <div role="status" className="space-y-3">
        <p className="text-xl">{result.length?'✗':'✓'} {phrase}</p>
        {result.map(({type,pos,value},i)=><p key={i}>{l(type)} · {pos} · <strong>{value}</strong></p>)}
        <div className="flex gap-2"><button className={btn} onClick={()=>{reset();field.current.focus();}}>{l('retry')}</button>
        <button className={btn} onClick={()=>{reset();setIndex((index+1)%3);}}>{t('grammar_practice_next')}</button></div>
      </div>}
    </section>}
  </>;
}
