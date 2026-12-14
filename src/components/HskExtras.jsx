import {useState} from 'react';
import {useTranslation} from 'react-i18next';
import {J} from '../styles/tokens';
import {tr} from '../data/courseText';
import {loc} from '../utils/loc';
import rows from '../data/hskExtras.json';
import SpeakButton from './ui/SpeakButton';

const words=rows.map(([id,topic,hanzi,pinyin,example,meanings])=>({
  id,topic,hanzi,pinyin,example,meaning:tr(meanings),level:id<=300?1:2,
}));
const labels={
  note:tr('Opcional · fuera del libro, las pruebas y el progreso|Optional · separate from textbook, tests and progress|Facultatif · hors manuel, tests et progression|Optional · unabhängig von Buch, Tests und Fortschritt|Facoltativo · separato da libro, prove e progressi|Opcional · fora do livro, provas e progresso'),
  all:tr('Todos los extras|All extras|Tous les bonus|Alle Extras|Tutti gli extra|Todos os extras'),
  grammar:tr('Conectores y estructuras|Connectors and structures|Connecteurs et structures|Bindewörter und Strukturen|Connettivi e strutture|Conectores e estruturas'),
  search:tr('Buscar en los extras|Search extras|Chercher dans les bonus|Extras durchsuchen|Cerca negli extra|Pesquisar extras'),
  practice:tr('Practicar con fichas|Practise with cards|Réviser avec des fiches|Mit Karten üben|Ripassa con le schede|Praticar com cartões'),
  reveal:tr('Ver significado|Show meaning|Voir le sens|Bedeutung anzeigen|Mostra significato|Ver significado'),
  list:tr('Volver a la lista|Back to list|Retour à la liste|Zur Liste|Torna alla lista|Voltar à lista'),
  repeat:tr('Repasar otra vez|Review again|Revoir|Nochmals üben|Ripassa ancora|Rever novamente'),
  both:tr('Ambos niveles|Both levels|Les deux niveaux|Beide Stufen|Entrambi i livelli|Ambos os níveis'),
};
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
const control='min-h-11 rounded-xl border border-[var(--hair)] px-3 py-2 text-sm';
export default function HskExtras({lesson}) {
  const {i18n,t}=useTranslation();
  const l=k=>loc(labels[k],i18n.language);
  const [scope,setScope]=useState(lesson);
  const [level,setLevel]=useState(0);
  const [query,search]=useState('');
  const [index,show]=useState(null);
  const [revealed,reveal]=useState(false);
  const topic=n=>n===0?l('grammar'):t('exam_lesson_label',{num:n});
  const filtered=words.filter(w=>(scope===-1||w.topic===scope)&&(!level||level===w.level)&&
    normalize([w.hanzi,w.pinyin,loc(w.meaning,i18n.language)].join(' ')).includes(normalize(query.trim())));
  const action={background:J.jade,color:J.onAccent};
  function card(w,visible) {
    return <article key={w.id} className="space-y-2 rounded-xl p-3" style={{background:J.paperHi}}>
      <small style={{color:J.inkSoft}}>HSK {w.level} · CTI #{w.id} · {topic(w.topic)}</small>
      <div className="flex items-center gap-3"><strong lang="zh" className="text-2xl">{w.hanzi}</strong>
        <SpeakButton text={{hanzi:w.hanzi,pinyin:w.pinyin}} size="md"/></div>
      {visible && <p><b>{w.pinyin}</b> · {loc(w.meaning,i18n.language)}</p>}
      <p className="text-lg" lang="zh">{w.example} <SpeakButton text={w.example}/></p>
    </article>;
  }
  return <section className="my-3 rounded-2xl border border-[var(--hair)] p-3 space-y-3" style={{color:J.ink}}>
    <p className="text-sm">{l('note')}</p>
    <small>Chinese Testing International · HSK 3.0 · 2025-11</small>
    {index===null ? <>
      <div className="flex flex-wrap gap-2">
        <select className={control+' max-w-full'} style={{background:J.paper}} value={scope} aria-label={t('lesson_label')} onChange={e=>setScope(+e.target.value)}>
          <option value="-1">{l('all')}</option>
          {[lesson,0,...Array.from({length:10},(_,i)=>i+1).filter(n=>n!==lesson)].map(n=><option key={n} value={n}>{topic(n)}</option>)}
        </select>
        <select aria-label="HSK" className={control} style={{background:J.paper}} value={level} onChange={e=>setLevel(+e.target.value)}>
          <option value="0">{l('both')}</option><option value="1">HSK 1</option><option value="2">HSK 2</option>
        </select>
      </div>
      <input type="search" className={control+' w-full'} style={{background:J.paper}} placeholder={l('search')} aria-label={l('search')} value={query} onChange={e=>search(e.target.value)}/>
      <button style={action} className={control+' w-full'} disabled={!filtered.length} onClick={()=>{show(0);reveal(false);}}>{l('practice')} · {filtered.length}</button>
      <div className="space-y-2 max-h-[55vh] overflow-y-auto">{filtered.map(w=>card(w,true))}</div>
    </> : <>
      <div className="flex justify-between items-center"><button className={control} onClick={()=>show(null)}>← {l('list')}</button>{index+1}/{filtered.length}</div>
      <div aria-live="polite">{card(filtered[index],revealed)}</div>
      <button className={control+' w-full'} style={action} onClick={()=>{
        if(revealed) show((index+1)%filtered.length);
        reveal(!revealed);
      }}>{!revealed?l('reveal'):index+1===filtered.length?l('repeat'):t('grammar_practice_next')}</button>
    </>}
  </section>;
}

