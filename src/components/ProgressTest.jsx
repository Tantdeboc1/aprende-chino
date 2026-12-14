import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { tr } from '../data/courseText.js';
import { loc } from '../utils/loc.js';
import { loadGrammarData, loadReadingStories } from '../utils/loadContent.js';
import { STORAGE_KEYS } from '../utils/storageKeys.js';
import { priorAnswers, bankFor, makeRound, results, reinforcement } from '../utils/progressTest.js';
import { loadSkillSessions, recordSkillSession } from '../utils/skillProgress.js';
import { trackExerciseComplete } from '../lib/usageAnalytics.js';
import { LESSON_NUMBERS } from '../styles/lessonColors.js';
import { J } from '../styles/tokens';
import SpeakButton from './ui/SpeakButton.jsx';

const copy = {
  vocabulary: tr('Vocabulario|Vocabulary|Vocabulaire|Wortschatz|Lessico|Vocabulário'),
  reading: tr('Lectura|Reading|Lecture|Lesen|Lettura|Leitura'),
  listening: tr('Escucha|Listening|Écoute|Hören|Ascolto|Escuta'),
  grammar: tr('Gramática|Grammar|Grammaire|Grammatik|Grammatica|Gramática'),
  all: tr('Todos|All|Tous|Alle|Tutti|Todos'),
  clear: tr('Quitar selección|Clear selection|Désélectionner|Auswahl aufheben|Deseleziona|Limpar seleção'),
  run: tr('Hacer la prueba|Take the test|Faire le test|Test machen|Fai la prova|Fazer o teste'),
  history: tr('Historial de pruebas|Test history|Historique des tests|Testverlauf|Cronologia delle prove|Histórico de testes'),
  review: tr('Practicar mis errores|Practise my mistakes|Retravailler mes erreurs|Fehler üben|Ripassa gli errori|Rever erros'),
  focus: tr('Prioridad de repaso|Review first|À revoir en priorité|Zuerst üben|Da ripassare|Rever primeiro'),
  skip: tr('Sin audio · omitir sin puntuar|No audio · skip without scoring|Sans audio · passer sans noter|Kein Ton · ohne Wertung überspringen|Senza audio · salta senza voto|Sem áudio · saltar sem pontuar'),
  skipped: tr('Sin evaluar|Not assessed|Non évalué|Nicht bewertet|Non valutato|Não avaliado'),
  retry: tr('No se pudo cargar el contenido. Vuelve a intentarlo con conexión.|Content unavailable. Retry online.|Contenu indisponible. Réessaie en ligne.|Inhalte nicht verfügbar. Online erneut versuchen.|Contenuto non disponibile. Riprova online.|Conteúdo indisponível. Tenta novamente online.'),
  errors: tr('Respuestas para repasar|Answers to review|Réponses à revoir|Antworten zum Üben|Risposte da ripassare|Respostas a rever'),
  done: tr('Ver resultado|View result|Voir le résultat|Ergebnis anzeigen|Vedi risultato|Ver resultado'),
  exit: tr('Cancelar prueba|Cancel test|Annuler le test|Test abbrechen|Annulla prova|Cancelar teste'),
  full: tr('Sin límite de tiempo|No time limit|Sans limite de temps|Ohne Zeitlimit|Senza limite di tempo|Sem limite de tempo'),
  reinforcement: tr('Refuerzo|Focused practice|Renforcement|Vertiefung|Ripasso|Reforço'),
};
const button = 'rounded-xl border border-[var(--hair)] p-3 font-semibold';
const primary = { background: J.jade, color: J.onAccent };
const recent = () => loadSkillSessions().filter(s => s.activity === 'progress-test' && Array.isArray(s.answers)).reverse();
const topicsOf = answers => [...new Set(answers.map(a=>a.lesson))].sort((a,b)=>a-b);

function saveDraft(round, answers = [], choice = null) {
  try {
    if (round) localStorage.setItem(STORAGE_KEYS.TEST_DRAFT, JSON.stringify({round,answers,choice}));
    else localStorage.removeItem(STORAGE_KEYS.TEST_DRAFT);
  } catch { /* Continue in memory if storage is unavailable. */ }
}

function readDraft(history) {
  try {
    const {round,answers,choice} = JSON.parse(localStorage.getItem(STORAGE_KEYS.TEST_DRAFT));
    if (typeof round.id !== 'string' || history.some(s=>s.id===round.id) ||
        !Array.isArray(round.items) || round.items.length>60 ||
        !Array.isArray(answers) || answers.length>=round.items.length ||
        !round.items.every(q=>LESSON_NUMBERS.includes(q.lesson) && Array.isArray(q.options) && q.options.includes(q.answer)) ||
        (choice!==null && !round.items[answers.length].options.includes(choice))) return {};
    return {round,answers,choice};
  } catch { return {}; }
}

export default function ProgressTest({ words, children }) {
  const { t,i18n } = useTranslation();
  const label = key => loc(copy[key], i18n.language);
  const [history,setHistory] = useState(recent);
  const [draft] = useState(()=>readDraft(history));
  const [topics,setTopics] = useState(()=>draft.round?.topics || history[0]?.answers.length && topicsOf(history.find(s=>!s.focused)?.answers || history[0].answers) || LESSON_NUMBERS);
  const [round,setRound] = useState(draft.round || null);
  const [answers,setAnswers] = useState(draft.answers || []);
  const [choice,setChoice] = useState(draft.choice ?? null);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState(false);
  const previous = history.find(s => !s.focused && topicsOf(s.answers).join() === topics.join());
  const current = round?.items[answers.length];
  const summary = results(answers);

  async function begin(focus) {
    setBusy(true);
    setError(false);
    try {
      const [grammar, reading] = await Promise.all([loadGrammarData(i18n.language), loadReadingStories(i18n.language)]);
      const bank = bankFor(topics, words, grammar, reading);
      const prior = round ? answers : priorAnswers(history, previous);
      const items = focus ? reinforcement(bank, prior) : makeRound(bank, prior);
      if (!items.length) throw new Error('Empty test');
      const attempt = { items, focus, topics, id: 'check-' + crypto.randomUUID(),
        parentId: focus ? round?.parentId || round?.id || previous?.id : undefined };
      saveDraft(attempt);
      setRound(attempt);
      setAnswers([]);
      setChoice(null);
    } catch { setError(true); }
    finally { setBusy(false); }
  }
  function advance(skip = false) {
    const {lesson,skill,index,answer} = current;
    const next = [...answers,{ lesson,skill,index,ok: skip ? null : choice === answer }];
    setAnswers(next);
    setChoice(null);
    if (next.length !== round.items.length) return saveDraft(round,next);
    const {correct,total} = results(next);
    if (!total) return saveDraft(null);
    recordSkillSession({ id: round.id, parentId: round.parentId, activity:'progress-test', correct,total,answers:next,focused:round.focus });
    saveDraft(null);
    setHistory(recent());
    trackExerciseComplete('global-exam');
  }
  const reset = () => { saveDraft(null); setRound(null); setChoice(null); setAnswers([]); setError(false); };
  const errorNote = error && <p role="alert">{label('retry')}</p>;
  const focusButton = weak => weak && <div className="space-y-2">
    <p>{label('focus')} · <strong>{label(weak.skill)}</strong></p>
    <button className={button} style={primary} disabled={busy} onClick={()=>begin(true)}>{label('review')}</button>
  </div>;

  if (!round) return <>
    <section className="rounded-2xl p-4 mb-5 space-y-4 border border-[var(--hair)]" style={{background:J.paperHi}}>
      <div className="flex items-center justify-between"><strong>{t('lesson_label')}</strong>
        <button className="underline p-2" onClick={()=>setTopics(topics.length===LESSON_NUMBERS.length?[]:LESSON_NUMBERS)}>
          {label(topics.length===LESSON_NUMBERS.length?'clear':'all')}</button></div>
      <div className="grid grid-cols-5 gap-2">{LESSON_NUMBERS.map(n=>
        <button className={button} aria-pressed={topics.includes(n)} aria-label={t('exam_lesson_label',{num:n})} key={n}
          style={topics.includes(n)?primary:{}}
          onClick={()=>setTopics(topics.includes(n)?topics.filter(x=>x!==n):[...topics,n].sort((a,b)=>a-b))}>{n}</button>)}</div>
      <p className="text-sm">{['vocabulary','grammar','reading','listening'].map(label).join(' · ')}</p>
      <button style={{background:J.red,color:J.onAccent}} className={button+' w-full disabled:opacity-50'} disabled={busy||!topics.length} onClick={()=>begin(false)}>
        {label('run')} {topics.length ? '· '+4*Math.max(2,topics.length) : ''}</button>
      <p className="text-sm text-center">{label('full')}</p>
      {previous && focusButton(results(priorAnswers(history,previous)).weak)}
      {errorNote}
      {history.length>0 && <details><summary className="cursor-pointer">{label('history')}</summary>
        {history.slice(0,20).map(s=><div key={s.id} className="border-t border-[var(--hair)] py-2 text-sm">
          <strong>{Math.round(s.correct*100/s.total)}/100</strong> · {new Date(s.at).toLocaleDateString(i18n.language)} · {s.focused ? label('reinforcement') : t('lesson_label')} {topicsOf(s.answers).join(', ')}
          <p>{results(s.answers).breakdown.filter(b=>b.total).map(b=>label(b.skill)+' '+b.hits+'/'+b.total).join(' · ')}</p>
        </div>)}</details>}
    </section>
    {children}
  </>;
  if (!current) return <section className="space-y-4 pb-8">
    <h2 className="text-center text-4xl font-bold" style={{color:J.jade}}>{summary.score ?? '–'}/100</h2>
    {round.focus && <p>{label('reinforcement')}</p>}
    {summary.breakdown.map(b=><div key={b.skill} className="flex justify-between gap-2">
      <strong>{label(b.skill)}</strong><span>{b.total ? b.hits+'/'+b.total : label('skipped')}</span></div>)}
    {answers.length>summary.total && <p>{label('skipped')} · {answers.length-summary.total}</p>}
    {focusButton(summary.weak)}
    {errorNote}
    {summary.weak && <details><summary>{label('errors')}</summary>
      {answers.map((a,i)=>a.ok === false && <p key={i} className="py-2 border-b border-[var(--hair)]">
        {label(a.skill)} · {t('exam_lesson_label',{num:a.lesson})} · {round.items[i].prompt} → <strong>{round.items[i].answer}</strong>
      </p>)}</details>}
    <button className={button+' w-full'} onClick={reset}>{t('global_exam_repeat_button')}</button>
  </section>;
  return <section className="space-y-4">
    <div className="flex justify-between"><strong>{label(current.skill)} · {t('exam_lesson_label',{num:current.lesson})}</strong>
      {answers.length+1}/{round.items.length}</div>
    <progress className="w-full" value={answers.length} max={round.items.length}/>
    {current.skill === 'listening' ? <div className="text-center"><SpeakButton text={current.prompt} size="lg"/>
      {choice===null && <button className="block mx-auto text-sm underline p-3" onClick={()=>advance(true)}>{label('skip')}</button>}</div>
      : <p className="whitespace-pre-line text-lg leading-relaxed">{current.prompt}</p>}
    {current.options.map(value=><button key={value} className={button+' block w-full'} disabled={choice!==null}
      style={choice!==null && value===current.answer?primary:value===choice?{background:J.red,color:J.onAccent}:{}}
      onClick={()=>{ saveDraft(round,answers,value); setChoice(value); }}>{value}</button>)}
    {choice!==null && <div role="status" className="space-y-2"><p>{choice===current.answer?'✓':'✗'} {current.skill==='listening' && current.prompt} · {current.answer}</p>
      <button className={button+' w-full'} style={primary} onClick={()=>advance()}>{answers.length+1===round.items.length?label('done'):t('grammar_practice_next')}</button></div>}
    <button className="underline p-2" onClick={reset}>{label('exit')}</button>
  </section>;
}
