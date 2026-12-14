// src/components/minigames/EchoSpeaking.jsx
// Repite la frase / shadowing (expresión oral): suena una frase en chino y hay
// que REPETIRLA de oído, SIN verla. Es el hermano "ciego" de Pronunciación:
// allí lees el texto en pantalla; aquí entrenas oído→boca (escuchar, retener y
// reproducir), y el texto solo se revela tras el intento como corrección.
//
// Requiere micrófono y un navegador con SpeechRecognition (Chrome/Edge/Safari;
// Firefox no soportado a 2026). Reutiliza el reconocimiento y el scoring de
// Pronunciación para no duplicar lógica.
import { useState, useEffect, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useTranslationPhrases } from '@/hooks/useTranslationPhrases.js';
import { loc } from '@/utils/loc.js';
import { shuffle } from '@/utils/arrayUtils.js';
import { hapticSuccess, hapticError } from '@/utils/haptic.js';
import { playSound } from '@/utils/gameAudio.js';
import { addXP } from '@/utils/streak.js';
import { updateChallengeProgress } from '@/utils/dailyChallenges.js';
import {
  recognize, isSpeechRecognitionSupported, SpeechErrorCode,
} from '@/utils/speechRecognition.js';
import { matchVoice } from '@/utils/voiceMatch.js';
import { speakChineseEnhanced } from '@/utils/tts-enhanced.js';
import { LESSON_COLORS, LESSON_NUMBERS, DEFAULT_LESSON_COLOR } from '@/styles/lessonColors.js';
import { useLessonFilter } from '@/utils/lessonFilter.js';
import { useGamePhase } from '@/utils/useGamePhase.js';
import { useHistorySubmenu } from '@/hooks/useHistorySubmenu.js';
import GameIntro from './GameIntro.jsx';
import GameResults from './GameResults.jsx';
import ListenRepeat from './ListenRepeat.jsx';

const ROUNDS = 6;

function pickRounds(phrases, lessonFilter) {
  const pool = lessonFilter !== null
    ? phrases.filter(p => p.lesson === lessonFilter)
    : phrases;
  return shuffle([...pool]).slice(0, ROUNDS);
}

// Mensajes de error en idioma actual con fallback (idéntico a Pronunciación).
function errorMessage(code, t) {
  switch (code) {
    case SpeechErrorCode.NO_PERMISSION:
      return t('pronunciation_err_permission', 'Necesito permiso del micrófono para escucharte.');
    case SpeechErrorCode.NO_SPEECH:
      return t('pronunciation_err_no_speech', 'No oí nada. Pulsa el botón y habla más alto.');
    case SpeechErrorCode.NETWORK:
      return t('pronunciation_err_network', 'Sin conexión al servicio de reconocimiento. Comprueba tu internet.');
    case SpeechErrorCode.UNSUPPORTED:
      return t('pronunciation_err_unsupported', 'Tu navegador no soporta reconocimiento de voz. Prueba con Chrome o Edge.');
    default:
      return t('pronunciation_err_unknown', 'Algo falló. Inténtalo otra vez.');
  }
}

export default function EchoSpeaking({ goBack, selectedLesson }) {
  const { t, i18n } = useTranslation();
  const supported = isSpeechRecognitionSupported();
  const { isIntro, isFinished, start, finish, restart } = useGamePhase('echo-speaking');

  const [rounds, setRounds]           = useState([]);
  const [currentIdx, setCurrentIdx]   = useState(0);
  const [status, setStatus]           = useState('idle');   // idle | listening | processing | result | error
  const [scoreInfo, setScoreInfo]     = useState(null);
  const [errorMsg, setErrorMsg]       = useState(null);
  const [freePractice, setFreePractice] = useState(null);
  const navigateFreePractice = useHistorySubmenu('voice-free', freePractice, setFreePractice, 'echo-speaking');
  const [revealed, setRevealed]       = useState(false);    // texto visible (tras intento o "Rendirse")
  const [totalScore, setTotalScore]   = useState(0);
  const [lessonFilter, setLessonFilter] = useLessonFilter(selectedLesson);

  const aliveRef = useRef(true);
  // Controles de la grabación en curso ({ stop, abort }); permiten terminar
  // la grabación pulsando de nuevo el botón, sin esperar al timeout.
  const controlsRef = useRef(null);
  const roundScoreRef = useRef(0);
  useEffect(() => {
    aliveRef.current = true;
    return () => { aliveRef.current = false; controlsRef.current?.abort(); };
  }, []);

  // Frases del idioma activo (chunk por idioma); null mientras carga.
  const phrases = useTranslationPhrases();

  const startGame = useCallback(() => {
    if (!phrases) return;
    setRounds(pickRounds(phrases, lessonFilter));
    setCurrentIdx(0);
    setScoreInfo(null);
    setErrorMsg(null);
    setRevealed(false);
    setStatus('idle');
    setTotalScore(0);
    roundScoreRef.current = 0;
  }, [lessonFilter, phrases]);

  useEffect(() => { startGame(); }, [startGame]);

  const current = rounds[currentIdx];

  // Reproduce la frase a repetir (es el "enunciado" del ejercicio).
  const handlePlay = () => {
    if (!current) return;
    try { speakChineseEnhanced(current.hanzi); } catch (_) {}
  };

  // Auto-reproduce la frase al entrar en cada ronda (pequeño delay para que el
  // cambio de pantalla no se coma el inicio del audio).
  useEffect(() => {
    if (freePractice || isIntro || isFinished || !current || !supported) return;
    const id = setTimeout(() => {
      try { speakChineseEnhanced(current.hanzi); } catch (_) {}
    }, 400);
    return () => clearTimeout(id);
  }, [current, isIntro, isFinished, freePractice, supported]);

  // Termina la grabación en curso a petición del usuario (segundo toque).
  const handleStopListening = () => {
    controlsRef.current?.stop();
  };

  const handleListen = async () => {
    if (!current || status === 'listening' || status === 'processing') return;
    setStatus('listening');
    setErrorMsg(null);
    setScoreInfo(null);
    try {
      const recognition = await recognize({
        lang: 'zh-CN', timeoutMs: 9000,
        onControls: (c) => { controlsRef.current = c; },
      });
      if (!aliveRef.current) return;
      setStatus('processing');
      const info = matchVoice(current.hanzi, recognition);
      setScoreInfo(info);
      setRevealed(true);      // tras el intento, mostramos la frase como corrección
      setStatus('result');
      const previousScore = roundScoreRef.current;
      roundScoreRef.current = info.score;
      setTotalScore(prev => prev - previousScore + info.score);

      if (info.level === 'perfect' || info.level === 'good') {
        hapticSuccess(); playSound('correct');
        addXP(info.level === 'perfect' ? 10 : 5);
        updateChallengeProgress('pronunciation', 1);
      } else {
        hapticError(); playSound('incorrect');
      }
    } catch (err) {
      if (!aliveRef.current) return;
      setErrorMsg(errorMessage(err.code, t));
      setStatus('error');
    }
  };

  const handleReveal = () => setRevealed(true);

  const handleNext = () => {
    if (currentIdx + 1 >= rounds.length) {
      finish();
      return;
    }
    setCurrentIdx(i => i + 1);
    roundScoreRef.current = 0;
    setScoreInfo(null);
    setErrorMsg(null);
    setRevealed(false);
    setStatus('idle');
  };

  const handleRetry = () => {
    setScoreInfo(null);
    setErrorMsg(null);
    setStatus('idle');
  };

  // ── Soporte no disponible ─────────────────────────────────────────
  if (freePractice) return <ListenRepeat phrases={phrases ? rounds : null} onBack={() => navigateFreePractice(null)} />;

  if (!supported) {
    return (
      <div className="min-h-screen bg-[var(--paper)] flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-[var(--paper-hi)] border border-[rgba(28,24,19,0.10)] rounded-2xl p-8 max-w-sm w-full">
          <div className="text-5xl mb-3">🎙️</div>
          <h2 className="text-xl font-bold text-[var(--ink)] mb-2">
            {t('pronunciation_unsupported_title', 'No disponible aquí')}
          </h2>
          <p className="text-sm text-[var(--ink-soft)] mb-6 leading-relaxed">
            {t('pronunciation_unsupported_body',
              'Esta actividad necesita el reconocimiento de voz del navegador. Funciona en Chrome, Edge y Safari. Si estás en Firefox, prueba con otro navegador.')}
          </p>
          <button onClick={() => navigateFreePractice(true)} className="mb-3 w-full rounded-xl bg-[var(--jade)] py-3 font-bold text-[var(--on-accent)]">{t('voice_free_title')}</button>
          <button onClick={goBack}
            className="w-full py-3 rounded-xl bg-[var(--red)] hover:bg-[var(--red-deep)] text-[var(--on-accent)] font-bold transition-colors">
            {t('translation_back', 'Volver')}
          </button>
        </div>
      </div>
    );
  }

  // ── Pantalla de explicación ───────────────────────────────────────
  if (isIntro) {
    return (
      <GameIntro
        gameId="echo-speaking"
        cn="跟"
        title={t('echo_title', 'Repite la frase')}
        subtitle={t('echo_subtitle', 'Escucha y repite sin mirar')}
        steps={[
          t('echo_intro_1', 'Sonará una frase en chino. Escúchala con atención (puedes repetirla con 🔊).'),
          t('echo_intro_2', 'Pulsa el micrófono y repítela en voz alta de memoria, sin verla escrita.'),
          t('voice_match_intro'),
          t('echo_intro_4', 'Son 6 frases por ronda. Necesitas dar permiso de micrófono.'),
        ]}
        onStart={start}
        onBack={goBack}
      />
    );
  }

  // ── Pantalla final ────────────────────────────────────────────────
  if (isFinished) {
    const avg = rounds.length > 0 ? Math.round(totalScore / rounds.length) : 0;
    return (
      <GameResults
        gameId="echo-speaking"
        title={t('echo_results_title', 'Resultado')}
        subtitle={t('voice_match_results')}
        score={avg}
        scoreLabel={t('voice_match_average')}
        onPlayAgain={() => { restart(); startGame(); }}
        onBack={goBack}
      />
    );
  }

  if (!current) {
    return (
      <div className="min-h-screen bg-[var(--paper)] flex items-center justify-center">
        <p className="text-[var(--mute)]">{t('common_loading', 'Cargando…')}</p>
      </div>
    );
  }

  // Renderiza la frase con marca por carácter cuando hay resultado (igual que
  // Pronunciación): aciertos en verde, fallos en rojo.
  const renderExpected = () => {
    if (!scoreInfo) {
      return <span className="text-[var(--ink)]">{current.hanzi}</span>;
    }
    const matches = scoreInfo.charMatches;
    let mi = 0;
    return [...current.hanzi].map((ch, i) => {
      if (/[。，！？、；：（）「」'"".,!?;:()[\]{}\s]/.test(ch)) {
        return <span key={i} className="text-[var(--mute)]">{ch}</span>;
      }
      const ok = matches[mi++];
      return (
        <span key={i} className="font-bold" style={{ color: ok ? '#2f6b4a' : '#c8392f' }}>{ch}</span>
      );
    });
  };

  const progress = ((currentIdx + (status === 'result' ? 1 : 0)) / rounds.length) * 100;
  const accent = LESSON_COLORS[current.lesson] || DEFAULT_LESSON_COLOR;

  return (
    <div className="min-h-screen bg-[var(--paper)] pb-24">
      {/* Header */}
      <div className={`bg-[var(--paper-hi)] border-b border-[rgba(28,24,19,0.10)] border-l-4 ${accent.border} px-4 pt-10 pb-4`}>
        <button onClick={goBack} className="flex items-center gap-1.5 text-[var(--mute)] hover:text-[var(--ink)] text-sm mb-3 transition-colors">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6"/></svg>
          {t('translation_back', 'Volver')}
        </button>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-[var(--ink)]">{t('echo_title', 'Repite la frase')}</h1>
            <p className="text-sm text-[var(--mute)]">{t('echo_subtitle', 'Escucha y repite sin mirar')}</p>
          </div>
          <div className="text-right">
            <p className={`text-2xl font-bold ${accent.text}`}>{Math.round(totalScore / Math.max(1, status === 'result' ? currentIdx + 1 : currentIdx))}</p>
            <p className="text-xs text-[var(--mute)]">{currentIdx + 1}/{rounds.length}</p>
          </div>
        </div>
        <div className="mt-3 h-1.5 bg-[var(--paper-hi2)] rounded-full overflow-hidden">
          <div className={`h-full ${accent.bg} rounded-full transition-all duration-500`} style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="px-4 pt-5 max-w-lg mx-auto space-y-4">
        {/* Filtro de lección */}
        <div className="flex gap-1.5 flex-wrap">
          <button
            onClick={() => setLessonFilter(null)}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
              lessonFilter === null
                ? `${accent.bg} text-[var(--on-accent)] border-transparent`
                : 'bg-[var(--paper-hi)] text-[var(--mute)] border-[rgba(28,24,19,0.10)] hover:border-[rgba(28,24,19,0.18)]'
            }`}
          >
            {t('sov_all_lessons', 'Todas')}
          </button>
          {LESSON_NUMBERS.map(n => (
            <button
              key={n}
              onClick={() => setLessonFilter(n)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                lessonFilter === n
                  ? `${(LESSON_COLORS[n] || DEFAULT_LESSON_COLOR).bg} text-[var(--on-accent)] border-transparent`
                  : 'bg-[var(--paper-hi)] text-[var(--mute)] border-[rgba(28,24,19,0.10)] hover:border-[rgba(28,24,19,0.18)]'
              }`}
            >
              L{n}
            </button>
          ))}
        </div>

        {/* Botón grande de audio — el "enunciado" a repetir */}
        <div className="bg-[var(--paper-hi)] border border-[rgba(28,24,19,0.10)] rounded-xl p-5 text-center">
          <p className="text-xs text-[var(--mute)] mb-3">{t('echo_listen_prompt', 'Escucha y repite')}</p>
          <button
            onClick={handlePlay}
            aria-label={t('echo_replay', 'Repetir audio')}
            className="mx-auto mb-1 flex items-center justify-center rounded-full transition active:scale-95"
            style={{ width: 96, height: 96, background: '#2f6b4a', color: '#f3d27a', border: 0, cursor: 'pointer', boxShadow: '0 8px 24px -8px rgba(31,74,51,0.55)' }}
          >
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
            </svg>
          </button>

          {/* Frase: oculta hasta el intento (o "Rendirse") */}
          <div className="mt-4 min-h-[64px] flex flex-col items-center justify-center">
            {revealed ? (
              <>
                <p className="text-3xl font-bold leading-snug mb-2">{renderExpected()}</p>
                <p className="text-sm text-[var(--jade-mid)] mb-1">{current.pinyin}</p>
                <p className="text-xs text-[var(--mute)] italic">
                  {loc(current.translations, i18n.language)}
                </p>
              </>
            ) : (
              <button
                onClick={handleReveal}
                className="text-xs px-3 py-1.5 rounded-lg bg-[var(--paper-hi2)] hover:bg-[var(--mute2)] text-[var(--ink-soft)] transition-colors"
              >
                {t('echo_reveal', 'No la pillo — mostrar frase')}
              </button>
            )}
          </div>
        </div>

        {/* Resultado de lo que dijo el usuario */}
        {scoreInfo && (
          <div className={`bg-[var(--paper-hi)] border border-[rgba(28,24,19,0.10)] rounded-xl p-4 ${
            scoreInfo.level === 'fail' ? 'j-shake' :
            (scoreInfo.level === 'perfect' || scoreInfo.level === 'good') ? 'j-pop' : 'animate-fade-in'
          }`}>
            <div className="flex items-baseline justify-between mb-2">
              <p className="text-xs text-[var(--mute)]">{t('voice_recognized_text')}</p>
              <p className={`text-xl font-bold ${
                scoreInfo.level === 'perfect' ? 'text-[var(--jade)]' :
                scoreInfo.level === 'good' ? 'text-[var(--jade-mid)]' :
                scoreInfo.level === 'partial' ? 'text-[var(--sand)]' : 'text-[var(--red)]'
              }`}>{t('voice_match_score', { score: scoreInfo.score })}</p>
            </div>
            <p className="text-lg text-[var(--ink)] mb-1">{scoreInfo.normRecognized || '—'}</p>
            <p className="text-xs italic" style={{
              color: scoreInfo.level === 'perfect' ? '#2f6b4a' :
                     scoreInfo.level === 'good' ? '#5a8f72' :
                     scoreInfo.level === 'partial' ? '#b88a3e' : '#c8392f'
            }}>
              {scoreInfo.level === 'perfect' && t('voice_match_exact')}
              {scoreInfo.level === 'good' && t('pronunciation_level_good', 'Muy bien.')}
              {scoreInfo.level === 'partial' && t('pronunciation_level_partial', 'Casi. Repite con más claridad.')}
              {scoreInfo.level === 'fail' && t('pronunciation_level_fail', 'No coincide. Inténtalo otra vez.')}
            </p>
            <p className="mt-2 text-xs text-[var(--mute)]">{t('voice_match_limit')}</p>
          </div>
        )}

        {/* Error */}
        {errorMsg && (
          <div className="bg-[var(--red-bg)] border border-[var(--red)] rounded-xl p-3 text-sm text-[var(--red-deep)]">
            {errorMsg}
            <button onClick={() => navigateFreePractice(true)} className="mt-3 block font-semibold underline">{t('voice_free_title')}</button>
          </div>
        )}

        {/* Botón grabar / siguiente */}
        <div className="flex gap-2">
          {status !== 'result' ? (
            <button
              onClick={status === 'listening' ? handleStopListening : handleListen}
              disabled={status === 'processing'}
              className={`flex-1 py-4 rounded-xl font-bold text-base transition-all duration-200 flex items-center justify-center gap-2 ${
                status === 'listening'
                  ? 'bg-[var(--red)] text-[var(--on-accent)] animate-pulse'
                  : 'bg-[var(--jade)] hover:bg-[var(--jade-deep)] text-[var(--on-accent)]'
              } disabled:opacity-60 disabled:cursor-not-allowed`}
              aria-label={status === 'listening'
                ? t('pronunciation_stop', 'Terminar grabación')
                : t('pronunciation_record', 'Grabar')}
            >
              <span className="text-xl">{status === 'listening' ? '⏹️' : status === 'processing' ? '⏳' : '🎤'}</span>
              {status === 'listening'
                ? t('pronunciation_stop', 'Terminar')
                : status === 'processing'
                  ? t('pronunciation_processing', 'Procesando…')
                  : t('echo_record', 'Repetir')}
            </button>
          ) : (
            <>
              <button
                onClick={handleRetry}
                className="flex-1 py-3 rounded-xl bg-[var(--paper-hi2)] hover:bg-[var(--mute2)] text-[var(--ink-soft)] font-medium transition-colors"
              >
                {t('pronunciation_retry', 'Reintentar')}
              </button>
              <button
                onClick={handleNext}
                className="flex-1 py-3 rounded-xl bg-[var(--red)] hover:bg-[var(--red-deep)] text-[var(--on-accent)] font-bold transition-colors"
              >
                {currentIdx + 1 >= rounds.length
                  ? t('pronunciation_finish', 'Terminar')
                  : t('pronunciation_next', 'Siguiente →')}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
