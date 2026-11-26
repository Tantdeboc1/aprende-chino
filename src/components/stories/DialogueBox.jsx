import { getLearningPrefs, aidInitiallyVisible, motionReduced } from '@/utils/learningPrefs.js';
// src/components/stories/DialogueBox.jsx
// Caja de diálogo estilo novela visual.
// - Efecto typewriter para el chino
// - Pinyin con visibilidad según dificultad (facil | normal | dificil)
// - Traducción al español siempre revelable al pulsar
// - Tap en la caja: completa el typewriter o avanza si ya está completo

import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { J } from '@/styles/tokens';
import { loc } from '@/utils/loc.js';

const WORD_HELP = {
  '你好': ['nǐ hǎo', { es: 'hola', en: 'hello', fr: 'bonjour', de: 'hallo', it: 'ciao', pt: 'olá' }],
  '名字': ['míngzi', { es: 'nombre', en: 'name', fr: 'prénom', de: 'Name', it: 'nome', pt: 'nome' }],
  '请问': ['qǐngwèn', { es: 'disculpa, ¿puedo preguntar?', en: 'excuse me, may I ask?', fr: 'excusez-moi', de: 'Entschuldigung', it: 'scusa', pt: 'com licença' }],
  '认识': ['rènshi', { es: 'conocer', en: 'to meet', fr: 'connaître', de: 'kennenlernen', it: 'conoscere', pt: 'conhecer' }],
  '高兴': ['gāoxìng', { es: 'contento', en: 'happy', fr: 'content', de: 'glücklich', it: 'felice', pt: 'contente' }],
  '什么': ['shénme', { es: 'qué', en: 'what', fr: 'quoi', de: 'was', it: 'cosa', pt: 'o que' }],
  '叫': ['jiào', { es: 'llamarse', en: 'to be called', fr: 's’appeler', de: 'heißen', it: 'chiamarsi', pt: 'chamar-se' }],
  '姓': ['xìng', { es: 'apellidarse', en: 'surname', fr: 'nom de famille', de: 'Nachname', it: 'cognome', pt: 'apelido' }],
};

const TYPE_SPEED_MS = 35;
// Cadencia natural: tras un signo de puntuación el typewriter respira antes
// de seguir, como haría un hablante (pausa larga al cerrar frase, media en
// comas y pausas menores).
const PAUSE_FULL  = /[。！？…]/; // fin de frase → pausa larga
const PAUSE_HALF  = /[，、；：]/; // pausa media
function delayAfter(ch) {
  if (PAUSE_FULL.test(ch)) return TYPE_SPEED_MS * 8;
  if (PAUSE_HALF.test(ch)) return TYPE_SPEED_MS * 4;
  return TYPE_SPEED_MS;
}

export default function DialogueBox({
  speakerName,
  chino,
  pinyin,
  traduccion,
  dificultad = 'normal',  // facil | normal | dificil
  onAdvance,
  isLast = false,
  speak,                  // (text, opts) => Promise — TTS de la app
  listenFirst = false,
  wordHelp = false,
  vocabulary = [],
}) {
  const { t, i18n } = useTranslation();
  const aids = getLearningPrefs();
  const reduceMotion = motionReduced();
  const [revealed, setRevealed] = useState(false);
  const textHidden = listenFirst && !revealed;
  const [shown, setShown] = useState('');
  const [done, setDone] = useState(false);
  const [showPinyin, setShowPinyin] = useState(dificultad === 'facil' || (dificultad === 'normal' && aidInitiallyVisible(aids.pinyin, false)));
  const [showEs, setShowEs] = useState(aidInitiallyVisible(aids.translation, false));
  const [playing, setPlaying] = useState(false);
  const [selectedWord, setSelectedWord] = useState(null);
  const timerRef = useRef(null);
  const dialogueRef = useRef(null);

  useEffect(() => {
    if (listenFirst && revealed) dialogueRef.current?.focus();
  }, [listenFirst, revealed]);

  useEffect(() => {
    // reset al cambiar de frase
    setShown('');
    setDone(false);
    setShowPinyin(dificultad === 'facil' || (dificultad === 'normal' && aidInitiallyVisible(aids.pinyin, false)));
    setShowEs(aidInitiallyVisible(aids.translation, false));
    setPlaying(false);

    // Cancelar cualquier TTS en curso al cambiar de frase
    try { window.speechSynthesis?.cancel?.(); } catch {}

    const cleanup = () => {
      clearTimeout(timerRef.current);
      try { window.speechSynthesis?.cancel?.(); } catch {}
    };
    if (listenFirst || reduceMotion) { setShown(chino || ''); setDone(true); return cleanup; }
    let i = 0;
    const chars = Array.from(chino || '');
    const tick = () => {
      i += 1;
      setShown(chars.slice(0, i).join(''));
      if (i >= chars.length) {
        setDone(true);
        return;
      }
      timerRef.current = setTimeout(tick, delayAfter(chars[i - 1]));
    };
    timerRef.current = setTimeout(tick, TYPE_SPEED_MS);

    return cleanup;
  }, [chino, dificultad, aids.pinyin, aids.translation, reduceMotion, listenFirst]);

  const handlePlay = async (e) => {
    e.stopPropagation();
    if (!speak || playing) return;
    setPlaying(true);
    try {
      await speak({ hanzi: chino, pinyin }, { category: 'pronunciation' });
    } catch (_) {}
    setPlaying(false);
  };

  const completeNow = () => {
    clearTimeout(timerRef.current);
    setShown(chino);
    setDone(true);
  };

  const handleClick = () => {
    if (!done) {
      completeNow();
      return;
    }
    // Si ya está completo: tap principal avanza.
    onAdvance?.();
  };

  // En modo normal, pulsar el chino revela el pinyin (sin avanzar).
  const handleChineseClick = (e) => {
    if (dificultad === 'normal' && !showPinyin) {
      e.stopPropagation();
      setShowPinyin(true);
    }
  };

  const pinyinVisible = dificultad === 'facil' || (dificultad === 'normal' && showPinyin);
  const pinyinAllowed = dificultad !== 'dificil';
  const helpEntries = Object.entries(WORD_HELP).map(([word, [pronunciation, meanings]]) => ({ word, pronunciation, meaning: loc(meanings, i18n.language) }));
  for (const entry of vocabulary) {
    if (entry.char && entry.meaning && chino.includes(entry.char) && !helpEntries.some(item => item.word === entry.char)) {
      helpEntries.push({ word: entry.char, pronunciation: entry.pinyin, meaning: entry.meaning });
    }
  }
  const matches = helpEntries.filter(item => chino.includes(item.word)).sort((a, b) => b.word.length - a.word.length);
  const visibleWords = matches.filter(item => !matches.some(other => other.word !== item.word && other.word.includes(item.word))).slice(0, 6);
  const selectedEntry = visibleWords.find(item => item.word === selectedWord);

  return (
    <div
      ref={dialogueRef}
      onClick={textHidden ? undefined : handleClick}
      role={textHidden ? undefined : 'button'}
      tabIndex={textHidden ? undefined : 0}
      onKeyDown={(e) => { if (!textHidden && e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); handleClick(); } }}
      style={{
        background: 'rgba(20, 16, 12, 0.78)',
        border: `1px solid ${J.hairS}`,
        borderRadius: 18,
        padding: '18px 18px 14px',
        color: J.onAccent,
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        cursor: textHidden ? 'default' : 'pointer',
        userSelect: 'none',
      }}
    >
      {/* Cabecera: nombre del personaje + botón de audio */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        marginBottom: 10,
      }}>
        <div style={{
          display: 'inline-block',
          background: J.jade,
          color: J.onAccent,
          fontSize: '0.75rem',
          fontWeight: 700,
          letterSpacing: '0.04em',
          padding: '3px 10px',
          borderRadius: 999,
        }}>
          {speakerName}
        </div>
        {speak && (
          <button
            onClick={handlePlay}
            aria-label={t('story_listen_line')}
            title={t('story_listen_line')}
            disabled={playing}
            style={{
              background: playing ? J.red : 'rgba(255,255,255,0.10)',
              border: `1px solid ${playing ? J.redDeep : 'rgba(255,255,255,0.18)'}`,
              color: J.onAccent,
              borderRadius: 999,
              width: textHidden ? 'auto' : 30,
              height: textHidden ? 44 : 30,
              gap: 8,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: playing ? 'default' : 'pointer',
              padding: textHidden ? '0 12px' : 0,
              transition: 'background 200ms ease, border 200ms ease',
            }}
          >
            {playing ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="2.4" strokeLinecap="round" className="story-spin">
                <path d="M21 12a9 9 0 1 1-6.2-8.55" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M11 5L6 9H3a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h3l5 4a1 1 0 0 0 1-.8V5.8a1 1 0 0 0-1-.8z"/>
                <path d="M15.5 8.5a4.5 4.5 0 0 1 0 7" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round"/>
                <path d="M18 5a8 8 0 0 1 0 14" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round"/>
              </svg>
            )}
            {textHidden && <span className="text-sm font-semibold">{t('story_listen_line')}</span>}
          </button>
        )}
      </div>

      {textHidden ? (
        <button type="button" onClick={() => setRevealed(true)}
          className="min-h-11 rounded-xl border px-3 text-sm font-semibold"
          style={{ borderColor: J.hairS, color: J.onAccent }}>
          {t('story_reveal_line')}
        </button>
      ) : <>
      {/* Frase china */}
      <p
        onClick={handleChineseClick}
        className="font-cn"
        style={{
          fontSize: '1.625rem',
          lineHeight: 1.35,
          fontWeight: 600,
          color: J.onAccent,
          margin: 0,
          minHeight: 36,
        }}
      >
        {shown}
        {!done && (
          <span style={{ opacity: 0.7, marginLeft: 2, animation: 'story-caret 0.9s steps(2) infinite' }}>▍</span>
        )}
      </p>

      {wordHelp && done && visibleWords.length > 0 && (
        <div onClick={e => e.stopPropagation()} style={{ marginTop: 10 }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {visibleWords.map(({ word }) => <button key={word} onClick={() => setSelectedWord(word)} style={{ border: '1px solid rgba(240,200,98,.5)', borderRadius: 20, padding: '4px 10px', color: J.butter, background: 'rgba(255,255,255,.08)', cursor: 'pointer' }}>{word}</button>)}
          </div>
          {selectedEntry && <div style={{ marginTop: 8, color: J.onAccent, fontSize: 14 }} role="status">
            <strong>{selectedEntry.word}</strong> · {selectedEntry.pronunciation} · {selectedEntry.meaning}
            {speak && <button onClick={() => speak({ hanzi: selectedEntry.word, pinyin: selectedEntry.pronunciation }, { category: 'pronunciation' })} aria-label={t('story_listen_word', 'Escuchar palabra')} style={{ marginLeft: 8, color: J.butter, background: 'transparent', border: 0, cursor: 'pointer' }}>🔊</button>}
          </div>}
        </div>
      )}

      {/* Pinyin */}
      {pinyinAllowed && (
        <p style={{
          margin: '6px 0 0',
          fontSize: '0.875rem',
          color: pinyinVisible ? 'rgba(240,200,98,0.95)' : 'rgba(255,255,255,0.35)',
          fontStyle: 'italic',
          minHeight: 18,
        }}>
          {pinyinVisible ? pinyin : (dificultad === 'normal' ? t('story_tap_pinyin_hint', '· toca el chino para ver el pinyin ·') : '')}
        </p>
      )}

      {/* Traducción */}
      <div style={{ marginTop: 8 }}>
        {showEs ? (
          <p style={{ margin: 0, fontSize: '0.84375rem', color: 'rgba(255,255,255,0.75)' }}>
            {traduccion}
          </p>
        ) : (
          <button
            onClick={(e) => { e.stopPropagation(); setShowEs(true); }}
            style={{
              background: 'transparent',
              border: `1px dashed rgba(255,255,255,0.25)`,
              color: 'rgba(255,255,255,0.5)',
              borderRadius: 8,
              padding: '4px 10px',
              fontSize: '0.6875rem',
              cursor: 'pointer',
            }}
          >
            {t('story_show_translation', 'mostrar traducción')}
          </button>
        )}
      </div>

      {/* Hint avance */}
      <div style={{
        marginTop: 12,
        textAlign: 'right',
        fontSize: '0.6875rem',
        color: 'rgba(255,255,255,0.45)',
        letterSpacing: '0.08em',
      }}>
        {done
          ? (isLast ? t('story_tap_finish', 'TOCA PARA TERMINAR ▸') : t('story_tap_continue', 'TOCA PARA CONTINUAR ▸'))
          : t('story_tap_skip', 'TOCA PARA SALTAR ▸')}
      </div>
      </>}

      <style>{`
        @keyframes story-caret { 0%, 100% { opacity: 0.2; } 50% { opacity: 1; } }
        @keyframes story-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .story-spin { animation: story-spin 900ms linear infinite; }
      `}</style>
    </div>
  );
}
