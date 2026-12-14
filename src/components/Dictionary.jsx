import { trackDictionaryEntry, trackDictionarySearch } from '@/lib/usageAnalytics.js';
import WordExamples from '@/components/ui/WordExamples.jsx';
// src/components/Dictionary.jsx
import { useCallback, useEffect, useMemo, useRef, useState, memo } from "react";
import Card from "@/components/ui/Card.jsx";
import Container from "@/components/ui/Container.jsx";
import { useTranslation } from 'react-i18next';
import { J } from '@/styles/tokens';
import CharacterSheet from "@/components/ui/CharacterSheet.jsx";
import ProfileBadge from "@/components/ui/ProfileBadge.jsx";
import { STORAGE_KEYS } from "@/utils/storageKeys.js";

const LESSON_COLORS = {
  1: { bg: J.redBg, fg: J.redDeep, border: J.red },
  2: { bg: J.sandBg, fg: J.sandDeep, border: J.sand },
  3: { bg: J.sandBg2, fg: J.sandDeep, border: J.sand },
  4: { bg: J.jadeBg, fg: J.jadeDeep, border: J.jade },
};

const FAV_KEY = STORAGE_KEYS.FAVORITES;

// ── Normalización (puras, a nivel de módulo para que sean estables y no entren
// como dependencias de los useMemo de filtrado) ─────────────────────────────
const decompose = (value) => String(value || '').toLowerCase().normalize('NFD');
const normalizeText = (value) => decompose(value).replace(/\p{Diacritic}/gu, '')
  .trim().replace(/\s+/g, ' ');
const normalizePinyin = (value) => decompose(value).replace(/u(?:\u0308|:)/g, 'v')
  .replace(/\p{Diacritic}/gu, '').replace(/[\s_'’0-5-]/g, '');

function loadFavorites() {
  try { return new Set(JSON.parse(localStorage.getItem(FAV_KEY) || '[]')); }
  catch { return new Set(); }
}

// ─── Dot de estado SRS ───────────────────────────────────────────────────────
function SRSDot({ srsData, t }) {
  const base = "w-2 h-2 rounded-full inline-block";
  if (!srsData || srsData.nextReview === null) {
    return <span title={t('dictionary_uninitiated_label')} className={base} style={{ background: J.mute2 }} />;
  }
  const now = Date.now();
  if (srsData.nextReview <= now) {
    return <span title={t('dictionary_pending_label')} className={`${base} animate-pulse`} style={{ background: J.sand }} />;
  }
  if (srsData.interval >= 21) {
    return <span title={t('dictionary_mastered_tooltip')} className={base} style={{ background: J.jade }} />;
  }
  return <span title={t('dictionary_learning_label')} className={base} style={{ background: J.jadeMid }} />;
}

// ─── Tarjeta de una palabra ──────────────────────────────────────────────────
// memo(): con hasta ~450 tarjetas en pantalla en la vista "Todas", escribir en
// el buscador no debe forzar a React a reconciliar cada una — solo las que
// realmente entran o salen del resultado filtrado.
const DictionaryCard = memo(function DictionaryCard({ char, srsData, isFav, onSelect, onToggleFavorite, onSpeak, t }) {
  const characterButtonRef = useRef(null);
  return (
    <Card
      onClick={() => onSelect(char, characterButtonRef.current)}
      className="hover:shadow-sm transition cursor-pointer relative active:scale-[0.98]"
      style={{
        background: J.paperHi, border: `1px solid ${J.hair}`,
        borderRadius: 18, padding: '1.5rem',
        // El navegador salta layout/paint de las tarjetas fuera del
        // viewport (el diccionario completo son cientos de tarjetas).
        contentVisibility: 'auto',
        containIntrinsicSize: 'auto 380px',
      }}
    >
      {/* Cabecera: lección + tipo + SRS dot + favorito */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-2">
          {char.lesson && (() => {
            const c = LESSON_COLORS[char.lesson] || LESSON_COLORS[1];
            return (
              <span style={{
                fontSize: '0.6875rem', padding: '2px 8px', borderRadius: 99, fontWeight: 700,
                background: c.bg, color: c.fg, border: `1px solid ${c.border}`,
              }}>
                L{char.lesson}
              </span>
            );
          })()}
          {char.isSupplementary && (
            <span style={{
              fontSize: '0.6875rem', padding: '2px 8px', borderRadius: 99, fontWeight: 700,
              background: J.sandBg, color: J.sandDeep, border: `1px solid ${J.sand}`,
            }}>extra</span>
          )}
          <SRSDot t={t} srsData={srsData} />
        </div>
        <div className="flex items-center gap-2">
          {char.type && <span className="text-xs italic" style={{ color: J.mute }}>{char.type}</span>}
          {/* Botón favorito — CJK 收 en vez de Star */}
          <button
            onClick={(e) => { e.stopPropagation(); onToggleFavorite(char.char); }}
            className="font-cn"
            style={{
              background: 'none', border: 0, cursor: 'pointer', fontSize: '1rem', fontWeight: 700,
              color: isFav ? J.red : J.mute2,
            }}
            title={isFav ? t('dictionary_remove_favorite') : t('dictionary_add_favorite')}
          >
            收
          </button>
        </div>
      </div>

      {/* Carácter principal */}
      <button
        ref={characterButtonRef}
        type="button"
        className="block w-full text-6xl text-center mb-3 font-cn rounded-lg"
        style={{ color: J.ink }}
      >
        {char.char}
      </button>

      <div className="space-y-2.5 j-rise">
        {/* Pinyin + audio */}
        <div className="flex justify-between items-center pb-2" style={{ borderBottom: `1px solid ${J.hair}` }}>
          <span className="text-sm font-semibold" style={{ color: J.mute }}>{t('dictionary_pinyin')}</span>
          <div className="flex items-center gap-2">
            <span className="text-lg" style={{ color: J.ink }}>{char.pinyin}</span>
            <button
              onClick={(e) => { e.stopPropagation(); onSpeak(char); }}
              aria-label={t('dictionary_listen_char', { char: char.char })}
              className="font-cn rounded-full"
              style={{
                padding: '4px 8px', background: J.jadeBg, color: J.jadeDeep,
                border: 0, cursor: 'pointer', fontSize: '0.8125rem', fontWeight: 700,
              }}
            >
              声
            </button>
          </div>
        </div>

        {/* Significado */}
        <div className="pb-2" style={{ borderBottom: `1px solid ${J.hair}` }}>
          <p className="font-semibold text-center text-base leading-snug" style={{ color: J.ink }}>{char.meaning}</p>
        </div>

        {/* Radical */}
        {char.radical && char.radical !== '—' && (
          <div className="flex justify-between items-center pb-2" style={{ borderBottom: `1px solid ${J.hair}` }}>
            <span className="text-xs" style={{ color: J.mute }}>{t('dictionary_radical')}</span>
            <span className="text-2xl font-cn" style={{ color: J.ink }}>{char.radical}</span>
          </div>
        )}

        <WordExamples word={char} />
      </div>
    </Card>
  );
});

export default function Dictionary({
  goBack,
  characters = [],
  speakChinese,
  searchTerm,
  setSearchTerm,
  selectedLesson,
  setSelectedLesson,
  showSupplementary,
  setShowSupplementary,
  lessonsData = [],
  progress,
}) {
  const { t } = useTranslation();

  // ── Favoritos ────────────────────────────────────────────────────────────
  const [favorites, setFavorites] = useState(loadFavorites);
  const [showFavorites, setShowFavorites] = useState(false);
  const [selectedChar, setSelectedChar] = useState(null);
  const characterTriggerRef = useRef(null);

  const openCharacter = useCallback((char, trigger) => {
    characterTriggerRef.current = trigger;
    trackDictionaryEntry();
    setSelectedChar(char);
  }, []);

  const closeCharacter = () => {
    setSelectedChar(null);
    characterTriggerRef.current?.focus();
    characterTriggerRef.current = null;
  };

  const toggleFavorite = useCallback((char) => {
    setFavorites(prev => {
      const next = new Set(prev);
      if (next.has(char)) next.delete(char); else next.add(char);
      localStorage.setItem(FAV_KEY, JSON.stringify([...next]));
      return next;
    });
  }, []);

  // ── Búsqueda con debounce ─────────────────────────────────────────────────
  const searchEdited = useRef(false);
  const [rawQuery, setRawQuery]         = useState(searchTerm || "");
  const [debouncedQuery, setDebounced]  = useState(rawQuery);

  useEffect(() => { setRawQuery(searchTerm || ""); }, [searchTerm]);

  useEffect(() => {
    const t = setTimeout(() => {
      if (searchEdited.current && rawQuery.trim()) trackDictionarySearch();
      searchEdited.current = false;
      setDebounced(rawQuery);
      if (typeof setSearchTerm === 'function') setSearchTerm(rawQuery);
    }, 300);
    return () => clearTimeout(t);
  }, [rawQuery, setSearchTerm]);

  // ── Filtrado ──────────────────────────────────────────────────────────────
  const filteredChars = useMemo(() => {
    let list = characters;

    if (selectedLesson !== null && selectedLesson !== undefined) {
      list = list.filter(c => c.lesson === selectedLesson);
    }
    if (!showSupplementary) list = list.filter(c => !c.isSupplementary);
    if (showFavorites)      list = list.filter(c => favorites.has(c.char));

    // Sin filtro de lección, un carácter presente en varias lecciones (p. ej.
    // 水 en L3 y L8) saldría dos veces. Colapsamos por carácter+significado:
    // los duplicados puros se unifican pero los homógrafos con distinta acepción
    // (给 "a; para" / "dar") se conservan como entradas separadas.
    if (selectedLesson === null || selectedLesson === undefined) {
      const seen = new Set();
      list = list.filter(c => {
        const key = `${c.char}|${c.meaning}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    }

    const qRaw = debouncedQuery.trim();
    if (!qRaw) return list;
    const qText = normalizeText(qRaw);
    const qPinyin = normalizePinyin(qRaw);
    const pinyinLike = /^[a-z]+$/.test(qPinyin);
    return list.filter(c => {
      if (pinyinLike && [c.pinyin, c.pinyinNumeric].some(value => normalizePinyin(value).startsWith(qPinyin))) return true;
      return String(c.char || "").includes(qRaw)
        || Boolean(qText && (normalizeText(c.meaning).includes(qText) || normalizeText(c.radical).includes(qText)));
    });
  }, [characters, debouncedQuery, selectedLesson, showSupplementary, showFavorites, favorites]);

  // Cuenta única por carácter+significado (coherente con el colapso de la lista
  // en la vista "Todas"; en vista por lección no hay duplicados). Memoizado:
  // sin esto, cada tecla del buscador recorría characters (hasta ~458) dos
  // veces solo para repintar estos contadores, que no dependen de la búsqueda.
  const { totalMain, totalSupp } = useMemo(() => {
    const countUnique = (predicate) => {
      const seen = new Set();
      return characters.filter(c => {
        if (!predicate(c)) return false;
        const key = `${c.char}|${c.meaning}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      }).length;
    };
    return {
      totalMain: countUnique(c => (selectedLesson === null || c.lesson === selectedLesson) && !c.isSupplementary),
      totalSupp: countUnique(c => (selectedLesson === null || c.lesson === selectedLesson) && c.isSupplementary),
    };
  }, [characters, selectedLesson]);

  const handleSpeak = useCallback((char) => {
    if (typeof speakChinese === 'function') speakChinese({ hanzi: char.char, pinyin: char.pinyin, pinyinNumeric: char.pinyinNumeric });
  }, [speakChinese]);

  return (
    <div className="min-h-screen p-4" style={{ background: J.paper }}>
      <Container size="lg">
        <div className="mb-6">
          <div className="flex items-start justify-between mb-4">
            <button onClick={goBack} className="flex items-center" style={{ color: J.inkSoft, fontWeight: 600, fontSize: '0.875rem', background: 'none', border: 0, cursor: 'pointer' }}>
              <span style={{ marginRight: 8, fontSize: '1rem' }}>←</span>
              {t('dictionary_back_to_menu')}
            </button>
            <ProfileBadge variant="light" />
          </div>

          <h1 className="text-3xl font-bold mb-1" style={{ color: J.ink }}>
            {t('dictionary_title')}<span style={{ color: J.red }}>.</span>
          </h1>
          <p className="mb-4 text-sm" style={{ color: J.inkSoft }}>
            {t('dictionary_word_count', { count: filteredChars.length })}
            {selectedLesson ? ` · ${t('dictionary_filter_lesson', { num: selectedLesson })}` : ` · ${t('dictionary_filter_all_lessons')}`}
            {showFavorites && ` · ${t('dictionary_filter_favorites_label')}`}
          </p>

          {/* Filtros por lección */}
          <div className="flex flex-wrap gap-2 mb-3">
            <button
              onClick={() => { typeof setSelectedLesson === 'function' && setSelectedLesson(null); setShowFavorites(false); }}
              style={{
                padding: '6px 12px', borderRadius: 99, fontSize: '0.8125rem', fontWeight: 700, cursor: 'pointer',
                border: `1px solid ${selectedLesson === null && !showFavorites ? J.ink : J.hair}`,
                background: selectedLesson === null && !showFavorites ? J.ink : J.paperHi,
                color: selectedLesson === null && !showFavorites ? J.paperHi : J.inkSoft,
              }}
            >
              {t('dictionary_filter_all')}
            </button>
            {lessonsData.map(l => {
              const colors = LESSON_COLORS[l.lesson] || LESSON_COLORS[1];
              const isActive = selectedLesson === l.lesson && !showFavorites;
              return (
                <button
                  key={l.lesson}
                  onClick={() => { typeof setSelectedLesson === 'function' && setSelectedLesson(isActive ? null : l.lesson); setShowFavorites(false); }}
                  style={{
                    padding: '6px 12px', borderRadius: 99, fontSize: '0.8125rem', fontWeight: 700, cursor: 'pointer',
                    border: `1px solid ${isActive ? colors.border : J.hair}`,
                    background: isActive ? colors.bg : J.paperHi,
                    color: isActive ? colors.fg : J.inkSoft,
                  }}
                  title={l.titleEs}
                >
                  {t('dictionary_filter_lesson', { num: l.lesson })}
                </button>
              );
            })}
            {/* Botón Favoritos */}
            <button
              onClick={() => { setShowFavorites(f => !f); typeof setSelectedLesson === 'function' && setSelectedLesson(null); }}
              className="flex items-center gap-1.5"
              style={{
                padding: '6px 12px', borderRadius: 99, fontSize: '0.8125rem', fontWeight: 700, cursor: 'pointer',
                border: `1px solid ${showFavorites ? J.sand : J.hair}`,
                background: showFavorites ? J.sandBg : J.paperHi,
                color: showFavorites ? J.sandDeep : J.inkSoft,
              }}
            >
              <span className="font-cn" style={{ fontSize: '0.875rem' }}>收</span>
              {t('dictionary_favorites_button')} ({favorites.size})
            </button>
          </div>

          {/* Toggle suplementarias */}
          <div className="flex items-center gap-3 mb-4">
            <button
              onClick={() => typeof setShowSupplementary === 'function' && setShowSupplementary(!showSupplementary)}
              className="flex items-center gap-2"
              style={{
                padding: '6px 12px', borderRadius: 99, fontSize: '0.8125rem', fontWeight: 600, cursor: 'pointer',
                border: `1px solid ${showSupplementary ? J.jade : J.hair}`,
                background: showSupplementary ? J.jadeBg : J.paperHi,
                color: showSupplementary ? J.jadeDeep : J.inkSoft,
              }}
            >
              <span className="font-cn" style={{ fontSize: '0.875rem' }}>补</span>
              {t('dictionary_extra_vocab')} ({totalSupp})
            </button>
            <span style={{ color: J.mute, fontSize: '0.75rem' }}>{totalMain} {t('dictionary_main_words')}</span>
          </div>

          {/* Buscador */}
          <div className="relative">
            <span className="font-cn absolute left-3 top-1/2 -translate-y-1/2" style={{ color: J.jade, fontSize: '1.25rem', fontWeight: 700 }}>找</span>
            <input
              type="text"
              placeholder={t('dictionary_search_placeholder')}
              value={rawQuery}
              onChange={event => {
                const query = event.target.value;
                searchEdited.current = true;
                setRawQuery(query);
              }}
              className="w-full pl-10 pr-4 py-3 rounded-lg text-lg placeholder-[var(--mute-strong)]"
              style={{
                border: `2px solid ${J.border}`, background: J.paperHi, color: J.ink,
              }}
              onFocus={e => e.target.style.borderColor = J.jade}
              onBlur={e => e.target.style.borderColor = J.border}
            />
          </div>
        </div>

        {/* Leyenda SRS — flex-wrap para que no desborde con texto grande (a11y) */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mb-4 text-xs" style={{ color: J.mute }}>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full inline-block" style={{ background: J.jade }} /> {t('dictionary_mastered_label')}</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full inline-block" style={{ background: J.sand }} /> {t('dictionary_pending_label')}</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full inline-block" style={{ background: J.jadeMid }} /> {t('dictionary_learning_label')}</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full inline-block" style={{ background: J.mute2 }} /> {t('dictionary_uninitiated_label')}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredChars.map((char) => (
            <DictionaryCard
              // Clave estable por contenido (no por índice): al filtrar,
              // React reutiliza la tarjeta correcta en vez de re-pintar
              // todas las posiciones.
              key={`${char.char}-${char.lesson}`}
              char={char}
              srsData={progress?.__srs?.[char.char] || null}
              isFav={favorites.has(char.char)}
              onSelect={openCharacter}
              onToggleFavorite={toggleFavorite}
              onSpeak={handleSpeak}
              t={t}
            />
          ))}
        </div>

        {filteredChars.length === 0 && (
          <div className="text-center mt-8">
            {showFavorites && favorites.size === 0
              ? <p className="text-xl" style={{ color: J.mute }}>{t('dictionary_no_favorites')}</p>
              : <p className="text-xl" style={{ color: J.mute }}>{t('dictionary_no_results')}</p>
            }
          </div>
        )}
      </Container>

      {/* Bottom-sheet con trazos animados */}
      {selectedChar && (
        <CharacterSheet
          char={selectedChar}
          onClose={closeCharacter}
          focusOnOpen
          onSpeak={handleSpeak}
          onToggleFavorite={toggleFavorite}
          isFav={favorites.has(selectedChar.char)}
          progress={progress}
        />
      )}
    </div>
  );
}
