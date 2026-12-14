import UsageAnalyticsSetting from './UsageAnalyticsSetting.jsx';
import { getLearningPrefs, setLearningPrefs, getMotionPref, setMotionPref } from '@/utils/learningPrefs.js';
import { getSyncStatus } from '@/utils/syncStatus.js';
import { speakChineseEnhanced, cancelSpeak } from '@/utils/tts-enhanced.js';
// src/components/SettingsScreen.jsx
// Configuración (no stats). Perfil editable, idioma, música, cuenta y
// datos. Las estadísticas y la racha viven en ProfileScreen.
import { useState, useMemo, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { J } from '@/styles/tokens';
import { JTopBar, JMark, JCard, JSection } from '@/components/jade';
import { AVATARS, getAvatarById, isAvatarUnlocked, DEFAULT_AVATAR_ID } from '@/data/avatars.js';
import { loadUserProfile, updateUserProfile, GENDERS, resolveAvatarSrc } from '@/utils/userProfile.js';
import { getStreak, setDailyGoal, DAILY_GOAL_PRESETS } from '@/utils/streak.js';
import { getLevelInfo } from '@/utils/leveling.js';
import { introsEnabled, setIntrosEnabled } from '@/utils/gameIntroPrefs.js';
import { restartTour } from '@/utils/tour.js';
import { bumpLocalDataRev, useLocalSnapshot } from '@/hooks/useLocalSnapshot.js';
import { useMusic } from '@/context/MusicContext.jsx';
import { useAuth } from '@/context/AuthContext.jsx';
import { APP_VERSION } from '@/utils/version.js';
import { getThemePref, setThemePref } from '@/utils/theme.js';
import { getFontScalePref, setFontScalePref } from '@/utils/fontScale.js';
import { getHighContrast, setHighContrast } from '@/utils/highContrast.js';
import { downloadBackup, inspectBackup, restoreBackup } from '@/utils/backup.js';
import ReadingAid from '@/components/ui/ReadingAid.jsx';
import { checkForUpdate } from '@/utils/pwaUpdate.js';
import { getSoundPrefs, setSoundPrefs } from '@/utils/soundPrefs.js';
import { assetUrl } from '@/utils/assets';
import { APP_NAME } from '@/utils/appInfo.js';
import { getNameModerationKey } from '@/utils/nameModeration.js';

const LANGUAGES = [
  { code: 'es', name: 'Español',   cn: '西' },
  { code: 'en', name: 'English',   cn: '英' },
  { code: 'fr', name: 'Français',  cn: '法' },
  { code: 'de', name: 'Deutsch',   cn: '德' },
  { code: 'it', name: 'Italiano',  cn: '意' },
  { code: 'pt', name: 'Português', cn: '葡' },
];

function ReadingPreview({ aids }) {
  const { t } = useTranslation();
  const pinyin = <span lang="zh-Latn-pinyin">Nǐ hǎo, nǐ zuìjìn zěnmeyàng?</span>;
  const translation = t('settings_preview_translation');

  return (
    <figure className="mt-3 space-y-1 rounded-xl border border-[var(--hair)] bg-[var(--paper)] p-3">
      <figcaption className="text-sm font-semibold text-[var(--ink-soft)]">{t('settings_reading_preview')}</figcaption>
      <p lang="zh-Hans" className="font-cn text-2xl text-[var(--ink)]">你好，你最近怎么样？</p>
      <p className="text-base text-[var(--jade-deep)]">
        {aids ? <ReadingAid key={aids.pinyin} kind="pinyin">{pinyin}</ReadingAid> : pinyin}
      </p>
      <p className="text-sm text-[var(--ink-soft)]">
        {aids ? <ReadingAid key={aids.translation} kind="translation">{translation}</ReadingAid> : translation}
      </p>
    </figure>
  );
}

// ─── Toggle reutilizable (mismo estilo que música/intros) ────────────────────
function PrefToggle({ label, hint, value, onChange, first = false }) {
  return (
    <div
      className="flex items-center justify-between"
      style={{ padding: '14px 18px', borderTop: first ? 'none' : `1px solid ${J.hair}` }}
    >
      <div style={{ minWidth: 0 }}>
        <p style={{ margin: 0, fontSize: '0.875rem', color: J.ink, fontWeight: 600 }}>{label}</p>
        {hint && <p style={{ margin: 0, fontSize: '0.6875rem', color: J.mute }}>{hint}</p>}
      </div>
      <button
        aria-label={label}
        onClick={onChange}
        aria-pressed={value}
        style={{
          flexShrink: 0, width: 48, height: 28, borderRadius: 99, border: 0,
          cursor: 'pointer', position: 'relative', marginLeft: 12,
          background: value ? J.jade : J.hairS,
          transition: 'background 200ms ease',
        }}
      >
        <span style={{
          position: 'absolute', top: 3, left: value ? 23 : 3,
          width: 22, height: 22, borderRadius: '50%', background: J.paperHi,
          transition: 'left 200ms ease', boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
        }} />
      </button>
    </div>
  );
}

// ─── Picker de avatar con tabs por género ───────────────────────────────────
function AvatarPicker({ currentId, gender, onSelect, onClose }) {
  const { t } = useTranslation();
  const [tab, setTab] = useState(gender || 'all');
  // Nivel del usuario para el gating de avatares desbloqueables.
  const userLevel = useMemo(() => getLevelInfo(getStreak().totalXP || 0).level, []);

  const filtered = useMemo(() => {
    if (tab === 'all') return AVATARS;
    return AVATARS.filter(a => a.gender === tab);
  }, [tab]);

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 100,
        background: 'rgba(0,0,0,0.55)',
        display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
        backdropFilter: 'blur(4px)',
        overflow: 'hidden',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        onWheel={e => e.stopPropagation()}
        onTouchMove={e => e.stopPropagation()}
        style={{
          width: '100%', maxWidth: 520,
          background: J.paperHi,
          borderRadius: '22px 22px 0 0',
          padding: '18px 18px 28px',
          maxHeight: '85vh',
          minHeight: 0,
          overflowY: 'auto',
          WebkitOverflowScrolling: 'touch',
          overscrollBehavior: 'contain',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div style={{
          width: 40, height: 4, borderRadius: 99,
          background: J.hairS, margin: '0 auto 14px',
        }} />

        <div className="flex items-center justify-between" style={{ marginBottom: 12 }}>
          <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 800, color: J.ink }}>{t('avatar_picker_title')}</h3>
          <button
            onClick={onClose}
            aria-label={t('aria_close', 'Cerrar')}
            style={{
              background: 'transparent', border: 0, cursor: 'pointer',
              color: J.mute, fontSize: '1.5rem', lineHeight: 1, padding: 4,
            }}
          >×</button>
        </div>

        <div className="flex gap-2" style={{ marginBottom: 14 }}>
          {[
            { id: 'all', label: t('avatar_picker_all'), cn: '全部' },
            ...GENDERS.map(g => ({ id: g.id, label: t(g.i18nKey), cn: g.cn })),
          ].map(tabOpt => {
            const on = tab === tabOpt.id;
            return (
              <button
                key={tabOpt.id}
                onClick={() => setTab(tabOpt.id)}
                style={{
                  background: on ? J.ink : J.paper,
                  color: on ? J.paperHi : J.inkSoft,
                  border: 0, borderRadius: 99,
                  padding: '7px 14px', fontSize: '0.78125rem', fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <span className="font-cn" style={{ marginRight: 6, fontSize: '0.8125rem' }}>{tabOpt.cn}</span>
                {tabOpt.label}
              </button>
            );
          })}
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(88px, 1fr))',
          gap: 10,
        }}>
          {filtered.map(av => {
            const selected = av.id === currentId;
            // El avatar equipado nunca se bloquea, aunque su nivel sea mayor
            // (usuarios que lo eligieron antes de existir el gating).
            const locked = !selected && !isAvatarUnlocked(av, userLevel);
            return (
              <button
                key={av.id}
                onClick={() => { if (!locked) onSelect(av.id); }}
                aria-disabled={locked}
                style={{
                  background: selected ? J.jade : J.paper,
                  border: `2px solid ${selected ? J.jadeDeep : J.hair}`,
                  borderRadius: 14,
                  padding: 6,
                  cursor: locked ? 'default' : 'pointer',
                  transition: 'transform 150ms ease, background 200ms ease',
                  transform: selected ? 'scale(1.04)' : 'scale(1)',
                  position: 'relative',
                  aspectRatio: '1 / 1',
                  overflow: 'hidden',
                }}
                title={locked ? t('avatar_locked_level', 'Se desbloquea al nivel {{level}}', { level: av.minLevel }) : t('avatar_' + av.id, av.label)}
              >
                <img
                  src={av.src}
                  alt={t('avatar_' + av.id, av.label)}
                  draggable={false}
                  style={{
                    width: '100%', height: '100%',
                    objectFit: 'cover', borderRadius: 10,
                    display: 'block',
                    filter: locked ? 'grayscale(1) brightness(0.75)' : 'none',
                    opacity: locked ? 0.6 : 1,
                  }}
                />
                {locked && (
                  <span style={{
                    position: 'absolute', inset: 0,
                    display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center', gap: 2,
                    color: '#fff', fontSize: '1rem',
                    textShadow: '0 1px 4px rgba(0,0,0,0.6)',
                  }}>
                    🔒
                    <span style={{ fontSize: '0.65625rem', fontWeight: 800 }}>
                      {t('avatar_locked_badge', 'Nv. {{level}}', { level: av.minLevel })}
                    </span>
                  </span>
                )}
                {selected && (
                  <span style={{
                    position: 'absolute', top: 4, right: 4,
                    background: J.butter, color: J.jadeDeep,
                    fontSize: '0.6875rem', fontWeight: 800,
                    width: 20, height: 20, borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.35)',
                  }}>✓</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function SettingsScreen({ userName, onUserNameChange, onProgressChange, allCharacters, onBack }) {
  const { t, i18n } = useTranslation();
  const music = useMusic();
  const { mode, user, signOut, migrateGuestToGoogle, pushSnapshot, deleteAccount } = useAuth();
  const [motion, setMotion] = useState(getMotionPref);
  const aids = useLocalSnapshot(getLearningPrefs);
  const sync = useLocalSnapshot(() => getSyncStatus(user?.uid), [user?.uid]);
  const [online, setOnline] = useState(() => navigator.onLine);
  const [voicePreview, setVoicePreview] = useState('idle');
  const voiceBusy = useRef(false);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update); window.addEventListener('offline', update);
    return () => { window.removeEventListener('online', update); window.removeEventListener('offline', update); if (voiceBusy.current) cancelSpeak(); };
  }, []);
  const previewVoice = async () => {
    if (voiceBusy.current) return;
    if (!window.speechSynthesis) { setVoicePreview('unavailable'); return; }
    voiceBusy.current = true; setVoicePreview('playing');
    let failed = false;
    try { await speakChineseEnhanced({ hanzi: '你好！今天我们一起学习中文。' }, { onError: () => { failed = true; } }); }
    catch { failed = true; }
    finally { voiceBusy.current = false; setVoicePreview(failed ? 'unavailable' : 'idle'); }
  };
  const [migrating, setMigrating] = useState(false);
  const [nameInput, setNameInput] = useState(userName || '');
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [profile, setProfile] = useState(() => loadUserProfile());
  const [showPicker, setShowPicker] = useState(false);
  const [dailyGoal, setDailyGoalState] = useState(() => getStreak().dailyGoal || 120);
  const [showIntros, setShowIntros] = useState(() => introsEnabled());
  const [theme, setTheme] = useState(() => getThemePref());
  const [fontScale, setFontScaleState] = useState(() => getFontScalePref());

  const handleThemeChange = (pref) => {
    setThemePref(pref); // aplica la clase .dark al instante
    setTheme(pref);
  };

  const handleFontScaleChange = (pref) => {
    setFontScalePref(pref); // reescala la raíz al instante
    setFontScaleState(pref);
  };

  const [highContrast, setHighContrastState] = useState(() => getHighContrast());
  const handleHighContrastToggle = () => {
    const next = !highContrast;
    setHighContrast(next); // aplica/quita la clase .high-contrast al instante
    setHighContrastState(next);
  };

  // Rearma el tutorial y vuelve al Home: el recorrido empieza allí, que es
  // donde viven sus dos últimos pasos. No sirve `onBack`, que solo existe si
  // se llegó a Ajustes desde el Perfil.
  const handleRestartTour = () => {
    restartTour();
    bumpLocalDataRev();
    window.dispatchEvent(new Event('open-home'));
  };

  // Botón "Buscar actualización": control percibido más que una garantía —
  // sigue usando el mismo check que corre solo cada 5 min (ver main.jsx), así
  // que si la CDN de GitHub Pages aún sirve el sw.js viejo no encontrará nada
  // nuevo aunque exista. 'idle' | 'checking' | 'found' | 'none' | 'unsupported'.
  const [updateCheck, setUpdateCheck] = useState('idle');
  const handleCheckUpdate = async () => {
    if (updateCheck === 'checking') return;
    setUpdateCheck('checking');
    const result = await checkForUpdate();
    setUpdateCheck(result === null ? 'unsupported' : result ? 'found' : 'none');
    setTimeout(() => setUpdateCheck('idle'), 4000);
  };
  const updateCheckHint = {
    idle: t('settings_update_hint', 'Comprueba si hay una versión nueva de la app.'),
    checking: t('settings_update_checking', 'Buscando…'),
    found: t('settings_update_found', '¡Hay una versión nueva! Actívala con el aviso de abajo.'),
    none: t('settings_update_none', 'Ya tienes la última versión.'),
    unsupported: t('settings_update_unsupported', 'No disponible ahora mismo.'),
  }[updateCheck];

  const handleIntrosToggle = () => {
    const next = !showIntros;
    setIntrosEnabled(next); // al activar limpia también los "no volver a mostrar"
    setShowIntros(next);
  };

  const handleDailyGoalChange = (xp) => {
    setDailyGoal(xp);
    setDailyGoalState(xp);
    pushSnapshot(); // la meta vive en streak data, que ya sincroniza
  };

  const handleNameBlur = () => {
    const trimmed = nameInput.trim();
    if (trimmed && !getNameModerationKey(trimmed) && trimmed !== userName) onUserNameChange(trimmed);
  };

  const handleReset = () => {
    onProgressChange({});
    setShowResetConfirm(false);
  };

  // ── Sonido: efectos, vibración y velocidad de la voz ────────────────
  const [soundPrefs, setSoundPrefsState] = useState(() => getSoundPrefs());
  const patchSound = (patch) => setSoundPrefsState(setSoundPrefs(patch));

  // ── Eliminar cuenta (modo Google): doble confirmación ───────────────
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteFailed, setDeleteFailed] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const handleDeleteAccount = async () => {
    if (deleting) return;
    setDeleting(true);
    setDeleteFailed(false);
    try {
      const result = await deleteAccount();
      if (!result?.ok) setDeleteFailed(true);
    } catch { setDeleteFailed(true); }
    finally { setDeleting(false); }
  };

  // ── Exportar / importar progreso (backup local en JSON) ─────────────
  const importInputRef = useRef(null);
  const [importMsg, setImportMsg] = useState(null); // { ok: bool, text: string }
  const [pendingBackup, setPendingBackup] = useState(null);
  const [importBusy, setImportBusy] = useState(false);
  const backupReviewRef = useRef(null);
  useEffect(() => { if (pendingBackup) backupReviewRef.current?.focus(); }, [pendingBackup]);

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // permite re-seleccionar el mismo archivo
    if (!file || importBusy) return;
    setImportBusy(true);
    setPendingBackup(null);
    setImportMsg(null);
    try {
      const text = await file.text();
      setPendingBackup({ text, ...inspectBackup(text) });
    } catch {
      setImportMsg({ ok: false, text: t('settings_import_error', 'Archivo no válido: usa un backup exportado desde la app.') });
    } finally {
      setImportBusy(false);
    }
  };

  const confirmImport = async () => {
    if (!pendingBackup || importBusy) return;
    setImportBusy(true);
    setImportMsg(null);
    try {
      restoreBackup(pendingBackup.text);
    } catch {
      setImportMsg({ ok: false, text: t('settings_backup_write_error') });
      setImportBusy(false);
      return;
    }
    setPendingBackup(null);
    // Guarda primero en la nube para que el arranque recupere los datos importados.
    if (mode === 'google') {
      let synced = false;
      try { synced = await pushSnapshot(); } catch { /* Keep the restored data available locally. */ }
      if (!synced) {
        bumpLocalDataRev();
        setImportMsg({ ok: true, text: t('settings_backup_sync_pending') });
        setImportBusy(false);
        return;
      }
    }
    setImportMsg({ ok: true, text: t('settings_import_ok', 'Progreso importado. Recargando…') });
    setTimeout(() => window.location.reload(), 900);
  };

  // Tras cualquier cambio de perfil, sincroniza con Firestore (no-op en
  // modo invitado). Sin esto, el género/avatar solo viajaba a la nube
  // cuando además cambiaba el progreso.
  const applyProfilePatch = (patch) => {
    setProfile(updateUserProfile(patch));
    pushSnapshot();
  };

  const handleGenderChange = (g) => applyProfilePatch({ gender: g });

  const handleAvatarChange = (avatarId) => {
    // Elegir un avatar de forma explícita significa "quiero este avatar":
    // desactivamos el uso de la foto de Google para que el cambio se vea de
    // inmediato. Si no, resolveAvatarSrc seguiría priorizando la foto de
    // Google (useGooglePhoto arranca en true) y el avatar nunca aparecería.
    applyProfilePatch({ avatarId, useGooglePhoto: false });
    setShowPicker(false);
  };

  const totalWords = allCharacters.filter(c => !c.isSupplementary).length;
  const currentAvatar = getAvatarById(profile.avatarId) || getAvatarById(DEFAULT_AVATAR_ID);
  const effectiveAvatar = resolveAvatarSrc(profile, mode, user?.photoURL, currentAvatar.src);

  return (
    <div className="settings-shell" style={{ minHeight: '100vh', background: J.paper, paddingBottom: 90 }}>
      <JTopBar
        left={
          onBack ? (
            <button
              onClick={onBack}
              style={{
                background: J.paperHi, border: `1px solid ${J.hair}`,
                borderRadius: 99, padding: '6px 12px',
                fontSize: '0.8125rem', color: J.ink, fontWeight: 700, cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 4,
              }}
            >
              ← {t('nav_profile', 'Perfil')}
            </button>
          ) : (
            <JMark />
          )
        }
        right={
          <span style={{ fontSize: '0.8125rem', color: J.inkSoft, fontWeight: 700 }}>
            {t('nav_settings')}
          </span>
        }
      />

      <div className="j-rise" style={{ padding: '6px 20px 24px' }}>

<h1 className="text-2xl font-bold" style={{ color: J.ink }}>{t('nav_settings')}</h1>
        <nav aria-label={t('settings_index')} className="settings-index">{['profile','learning','appearance','audio','account'].map(id => <a key={id} href={'#settings-' + id} onClick={e => { e.preventDefault(); document.getElementById('settings-' + id)?.scrollIntoView({ behavior: 'auto', block: 'start' }); }}>{t('settings_group_' + id)}</a>)}</nav>
        <section id="settings-profile" className="settings-group" aria-labelledby="settings-title-profile"><h2 id="settings-title-profile" className="settings-group-title">{t('settings_group_profile')}</h2>
        {/* ─── Perfil (nick + género + avatar) ─────────────────────────── */}
        <JSection label={t('settings_section_profile')} cn="个人资料" />
        <JCard padding="0">
          {/* Nick */}
          <div style={{ padding: '14px 18px' }}>
            <p style={{ fontSize: '0.6875rem', color: J.mute, fontWeight: 600, marginBottom: 6, letterSpacing: '0.04em' }}>{t('settings_label_nick')}</p>
            <input
              type="text"
              value={nameInput}
              onChange={e => setNameInput(e.target.value)}
              onBlur={handleNameBlur}
              onKeyDown={e => { if (e.key === 'Enter') e.target.blur(); }}
              style={{
                width: '100%', padding: '10px 14px', background: J.paper,
                border: `1px solid ${J.border}`, borderRadius: 12,
                fontSize: '0.875rem', color: J.ink,
              }}
              onFocus={e => e.target.style.borderColor = J.jade}
              onBlurCapture={e => e.target.style.borderColor = J.hair}
            />
            {nameInput.trim() && getNameModerationKey(nameInput.trim()) && (
              <p role="alert" style={{ color: J.red, fontSize: '0.75rem', margin: '6px 2px 0' }}>
                {t('name_not_allowed', 'Ese nombre no está permitido. Elige otro.')}
              </p>
            )}
          </div>

          {/* Género */}
          <div style={{ padding: '14px 18px', borderTop: `1px solid ${J.hair}` }}>
            <p style={{ fontSize: '0.6875rem', color: J.mute, fontWeight: 600, marginBottom: 8, letterSpacing: '0.04em' }}>{t('settings_label_gender')}</p>
            <div className="flex flex-wrap gap-2">
              {GENDERS.map(g => {
                const on = profile.gender === g.id;
                return (
                  <button
                    key={g.id}
                    onClick={() => handleGenderChange(g.id)}
                    className="flex items-center gap-2"
                    style={{
                      padding: '8px 14px', borderRadius: 99, border: 0, cursor: 'pointer',
                      background: on ? J.ink : J.paper,
                      color: on ? J.paperHi : J.inkSoft,
                      fontSize: '0.78125rem', fontWeight: 700,
                    }}
                  >
                    <span className="font-cn" style={{ fontSize: '0.875rem' }}>{g.cn}</span>
                    {t(g.i18nKey)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Avatar */}
          <div style={{ padding: '14px 18px', borderTop: `1px solid ${J.hair}` }}>
            <p style={{ fontSize: '0.6875rem', color: J.mute, fontWeight: 600, marginBottom: 8, letterSpacing: '0.04em' }}>{t('settings_label_avatar')}</p>
            <button
              onClick={() => setShowPicker(true)}
              className="flex items-center gap-3 w-full"
              style={{
                background: J.paper, border: `1px solid ${J.hair}`,
                borderRadius: 12, padding: '10px 14px',
                cursor: 'pointer', textAlign: 'left',
              }}
            >
              <img
                src={effectiveAvatar.src}
                alt={t('avatar_' + currentAvatar.id, currentAvatar.label)}
                referrerPolicy="no-referrer"
                style={{ width: 44, height: 44, objectFit: 'cover', borderRadius: 10, display: 'block' }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: '0.84375rem', color: J.ink, fontWeight: 700 }}>
                  {effectiveAvatar.isGoogle ? t('settings_avatar_google_label', 'Foto de Google') : t('avatar_' + currentAvatar.id, currentAvatar.label)}
                </p>
                <p style={{ margin: 0, fontSize: '0.6875rem', color: J.mute }}>{t('settings_avatar_change_hint')}</p>
              </div>
              <span style={{ color: J.mute, fontWeight: 700 }}>→</span>
            </button>
          </div>

          {/* Toggle: usar foto de Google */}
          {mode === 'google' && user?.photoURL && (
            <div className="flex items-center justify-between" style={{ padding: '14px 18px', borderTop: `1px solid ${J.hair}` }}>
              <div style={{ minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: '0.875rem', color: J.ink, fontWeight: 600 }}>
                  {t('settings_use_google_photo', 'Usar foto de Google')}
                </p>
                <p style={{ margin: 0, fontSize: '0.6875rem', color: J.mute }}>
                  {t('settings_use_google_photo_hint', 'Si la desactivas se mostrará el avatar elegido')}
                </p>
              </div>
              <button
                onClick={() => applyProfilePatch({ useGooglePhoto: !(profile.useGooglePhoto !== false) })}
                aria-pressed={profile.useGooglePhoto !== false}
                style={{
                  flexShrink: 0, width: 48, height: 28, borderRadius: 99, border: 0,
                  cursor: 'pointer', position: 'relative',
                  background: profile.useGooglePhoto !== false ? J.jade : J.hairS,
                  transition: 'background 200ms ease',
                }}
              >
                <span style={{
                  position: 'absolute', top: 3, left: profile.useGooglePhoto !== false ? 23 : 3,
                  width: 22, height: 22, borderRadius: '50%', background: J.paperHi,
                  transition: 'left 200ms ease', boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
                }} />
              </button>
            </div>
          )}
        </JCard>

        </section>
        <section id="settings-learning" className="settings-group" aria-labelledby="settings-title-learning"><h2 id="settings-title-learning" className="settings-group-title">{t('settings_group_learning')}</h2>
        {/* ─── Meta diaria ─────────────────────────────────────────────── */}
        <JSection label={t('settings_daily_goal', 'Meta diaria')} cn="目标" />
        <JCard padding="14px 18px">
          <div className="flex flex-wrap gap-2">
            {DAILY_GOAL_PRESETS.map(p => {
              const on = dailyGoal === p.xp;
              return (
                <button
                  key={p.id}
                  onClick={() => handleDailyGoalChange(p.xp)}
                  className="flex items-center gap-2"
                  style={{
                    padding: '8px 14px', borderRadius: 99, border: 0, cursor: 'pointer',
                    background: on ? J.ink : J.paper,
                    color: on ? J.paperHi : J.inkSoft,
                    fontSize: '0.78125rem', fontWeight: 700,
                  }}
                >
                  <span style={{ fontSize: '0.875rem' }}>{p.icon}</span>
                  {t(`settings_goal_${p.id}`)}
                  <span style={{ opacity: 0.7, fontWeight: 600 }}>{p.xp} XP</span>
                </button>
              );
            })}
          </div>
          <p style={{ margin: '10px 0 0', fontSize: '0.6875rem', color: J.mute }}>
            {t('settings_daily_goal_hint', 'XP que necesitas cada día para mantener tu objetivo. Una historia perfecta da 120 XP.')}
          </p>
        </JCard>

        {/* ─── Tutorial ────────────────────────────────────────────────── */}
        <JSection label={t('settings_section_tour', 'Tutorial')} cn="教程" />
        <JCard padding="0">
          <div className="flex items-center justify-between" style={{ padding: '14px 18px' }}>
            <div style={{ minWidth: 0 }}>
              <p style={{ margin: 0, fontSize: '0.875rem', color: J.ink, fontWeight: 600 }}>
                {t('settings_tour_label', 'Recorrido guiado')}
              </p>
              <p style={{ margin: 0, fontSize: '0.6875rem', color: J.mute }}>
                {t('settings_tour_hint', 'Vuelve a ver la explicación de las secciones de la app.')}
              </p>
            </div>
            <button
              onClick={handleRestartTour}
              style={{
                flexShrink: 0, marginLeft: 12, minHeight: 44, padding: '0 16px',
                borderRadius: 12, border: `1px solid ${J.hair}`,
                background: J.paperHi, color: J.ink,
                fontSize: '0.8125rem', fontWeight: 700, cursor: 'pointer',
              }}
            >
              {t('settings_tour_button', 'Ver otra vez')}
            </button>
          </div>
        </JCard>

        {/* ─── Minijuegos ──────────────────────────────────────────────── */}
        <JSection label={t('settings_section_games', 'Minijuegos')} cn="游戏" />
        <JCard padding="0">
          <div className="flex items-center justify-between" style={{ padding: '14px 18px' }}>
            <div style={{ minWidth: 0 }}>
              <p style={{ margin: 0, fontSize: '0.875rem', color: J.ink, fontWeight: 600 }}>
                {t('settings_game_intros_label', 'Explicaciones de los juegos')}
              </p>
              <p style={{ margin: 0, fontSize: '0.6875rem', color: J.mute }}>
                {t('settings_game_intros_hint', 'Mostrar las instrucciones antes de cada minijuego. Al activarlo se restauran también las ocultadas con "No volver a mostrar".')}
              </p>
            </div>
            <button
              onClick={handleIntrosToggle}
              aria-pressed={showIntros}
              style={{
                flexShrink: 0, width: 48, height: 28, borderRadius: 99, border: 0,
                cursor: 'pointer', position: 'relative', marginLeft: 12,
                background: showIntros ? J.jade : J.hairS,
                transition: 'background 200ms ease',
              }}
            >
              <span style={{
                position: 'absolute', top: 3, left: showIntros ? 23 : 3,
                width: 22, height: 22, borderRadius: '50%', background: J.paperHi,
                transition: 'left 200ms ease', boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
              }} />
            </button>
          </div>
        </JCard>

        {/* ─── Idioma ──────────────────────────────────────────────────── */}
        <JSection label={t('settings_language')} cn="语言" />
        <JCard padding="14px 18px">
          <div className="flex flex-wrap gap-2">
            {LANGUAGES.map(lang => {
              const on = i18n.language === lang.code;
              return (
                <button
                  key={lang.code}
                  onClick={() => i18n.changeLanguage(lang.code)}
                  className="flex items-center gap-2"
                  style={{
                    padding: '7px 14px', borderRadius: 99, border: 0, cursor: 'pointer',
                    background: on ? J.ink : J.paper,
                    color: on ? J.paperHi : J.inkSoft,
                    fontSize: '0.78125rem', fontWeight: 700,
                  }}
                >
                  <span className="font-cn" style={{ fontSize: '0.875rem' }}>{lang.cn}</span>
                  {lang.name}
                </button>
              );
            })}
          </div>
        </JCard>

        {/* ─── Apariencia (tema claro/oscuro) ──────────────────────────── */}

        <JSection label={t('settings_reading_aids')} cn="读" />
        <JCard padding="18px">
          <p className="text-xs mb-4" style={{ color: J.inkSoft }}>{t('settings_reading_aids_hint')}</p>
          {['pinyin', 'translation'].map(kind => <div key={kind} className="mb-4">
            <p className="text-sm font-semibold mb-2" style={{ color: J.ink }}>{t('settings_aid_' + kind)}</p>
            <div className="flex flex-wrap gap-2">{['activity', 'always', 'tap'].map(value => <button key={value} aria-pressed={aids[kind] === value}
              onClick={() => setLearningPrefs({ [kind]: value })} className="rounded-xl px-3 py-2 text-xs font-semibold"
              style={{ background: aids[kind] === value ? J.jadeBg : J.paper, color: J.inkSoft, border: `1px solid ${J.hair}` }}>{t('settings_aid_' + value)}</button>)}</div>
          </div>)}
          <ReadingPreview aids={aids} />
        </JCard>
        </section>
        <section id="settings-appearance" className="settings-group" aria-labelledby="settings-title-appearance"><h2 id="settings-title-appearance" className="settings-group-title">{t('settings_group_appearance')}</h2>
        <JSection label={t('settings_appearance', 'Apariencia')} cn="外观" />
        <JCard padding="14px 18px">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'light',  icon: '☀️', label: t('theme_light', 'Claro') },
              { id: 'dark',   icon: '🌙', label: t('theme_dark', 'Oscuro') },
              { id: 'system', icon: '🖥️', label: t('theme_system', 'Sistema') },
            ].map(opt => {
              const on = theme === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => handleThemeChange(opt.id)}
                  className="flex items-center gap-2"
                  style={{
                    padding: '8px 14px', borderRadius: 99, border: 0, cursor: 'pointer',
                    background: on ? J.ink : J.paper,
                    color: on ? J.paperHi : J.inkSoft,
                    fontSize: '0.78125rem', fontWeight: 700,
                  }}
                >
                  <span style={{ fontSize: '0.875rem' }}>{opt.icon}</span>
                  {opt.label}
                </button>
              );
            })}
          </div>
          <p style={{ margin: '10px 0 0', fontSize: '0.6875rem', color: J.mute }}>
            {t('settings_appearance_hint', '«Sistema» sigue el modo claro/oscuro de tu dispositivo.')}
          </p>
        </JCard>

        {/* ─── Tamaño de texto (accesibilidad) ─────────────────────────── */}
        <JSection label={t('settings_text_size', 'Tamaño de texto')} cn="字号" />
        <JCard padding="14px 18px">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'normal', label: t('text_size_normal', 'Normal'),      preview: '0.875rem' },
              { id: 'large',  label: t('text_size_large', 'Grande'),       preview: '1.0625rem' },
              { id: 'xlarge', label: t('text_size_xlarge', 'Muy grande'),  preview: '1.25rem' },
            ].map(opt => {
              const on = fontScale === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => handleFontScaleChange(opt.id)}
                  aria-pressed={on}
                  style={{
                    padding: '8px 14px', borderRadius: 99, border: 0, cursor: 'pointer',
                    background: on ? J.ink : J.paper,
                    color: on ? J.paperHi : J.inkSoft,
                    fontSize: opt.preview, fontWeight: 700, lineHeight: 1,
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          <p style={{ margin: '10px 0 0', fontSize: '0.6875rem', color: J.mute }}>
            {t('settings_text_size_hint', 'Agranda todo el texto de la app para leerlo mejor.')}
          </p>
          <ReadingPreview />
        </JCard>

        {/* ─── Alto contraste (accesibilidad) ──────────────────────────── */}
        <JCard padding="0">
          <PrefToggle
            first
            label={t('settings_high_contrast', 'Alto contraste')}
            hint={t('settings_high_contrast_hint', 'Colores más marcados y bordes definidos.')}
            value={highContrast}
            onChange={handleHighContrastToggle}
          />
        </JCard>

        {/* ─── Música ──────────────────────────────────────────────────── */}

        <JSection label={t('settings_motion')} cn="动" />
        <JCard padding="18px"><div className="flex flex-wrap gap-2">{['system', 'reduced', 'full'].map(value => <button key={value} aria-pressed={motion === value}
          onClick={() => { setMotionPref(value); setMotion(value); }} className="rounded-xl px-3 py-2 text-xs font-semibold"
          style={{ background: motion === value ? J.jadeBg : J.paper, color: J.inkSoft, border: `1px solid ${J.hair}` }}>{t('settings_motion_' + value)}</button>)}</div>
          <p className="text-xs mt-3" style={{ color: J.inkSoft }}>{t('settings_motion_hint')}</p>
        </JCard>
        </section>
        <section id="settings-audio" className="settings-group" aria-labelledby="settings-title-audio"><h2 id="settings-title-audio" className="settings-group-title">{t('settings_group_audio')}</h2>
        {music && (
          <>
            <JSection label={t('settings_music_title')} cn="音乐" />
            <JCard padding="0">
              <div className="flex items-center justify-between" style={{ padding: '14px 18px' }}>
                <div style={{ minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: '0.875rem', color: J.ink, fontWeight: 600 }}>{t('settings_music_label')}</p>
                  <p style={{ margin: 0, fontSize: '0.6875rem', color: J.mute }}>{t('settings_music_credit')}</p>
                </div>
                <button
                  onClick={() => music.toggle()}
                  aria-pressed={music.enabled}
                  style={{
                    flexShrink: 0, width: 48, height: 28, borderRadius: 99, border: 0,
                    cursor: 'pointer', position: 'relative',
                    background: music.enabled ? J.jade : J.hairS,
                    transition: 'background 200ms ease',
                  }}
                >
                  <span style={{
                    position: 'absolute', top: 3, left: music.enabled ? 23 : 3,
                    width: 22, height: 22, borderRadius: '50%', background: J.paperHi,
                    transition: 'left 200ms ease', boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
                  }} />
                </button>
              </div>

              <div style={{ padding: '14px 18px', borderTop: `1px solid ${J.hair}` }}>
                <div className="flex items-center justify-between" style={{ marginBottom: 8 }}>
                  <p style={{ margin: 0, fontSize: '0.6875rem', color: J.mute, fontWeight: 600, letterSpacing: '0.04em' }}>{t('settings_volume')}</p>
                  <span style={{ fontSize: '0.75rem', color: J.inkSoft, fontWeight: 700 }}>{Math.round(music.volume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0" max="1" step="0.05"
                  value={music.volume}
                  onChange={e => music.setVolume(parseFloat(e.target.value))}
                  style={{ width: '100%', accentColor: J.jade, cursor: 'pointer' }}
                />
              </div>
            </JCard>
          </>
        )}

        {/* ─── Sonido (efectos, vibración, velocidad de voz) ───────────── */}
        <JSection label={t('settings_sound_title', 'Sonido y vibración')} cn="音效" />
        <JCard padding="0">
          <PrefToggle
            first
            label={t('settings_effects_label', 'Efectos de sonido')}
            hint={t('settings_effects_hint', 'Sonidos de acierto y error en los ejercicios.')}
            value={soundPrefs.effects}
            onChange={() => patchSound({ effects: !soundPrefs.effects })}
          />
          <PrefToggle
            label={t('settings_haptics_label', 'Vibración')}
            hint={t('settings_haptics_hint', 'Vibración al responder (según dispositivo).')}
            value={soundPrefs.haptics}
            onChange={() => patchSound({ haptics: !soundPrefs.haptics })}
          />
          <div style={{ padding: '14px 18px', borderTop: `1px solid ${J.hair}` }}>
            <p style={{ margin: '0 0 8px', fontSize: '0.875rem', color: J.ink, fontWeight: 600 }}>
              {t('settings_voice_rate_label', 'Velocidad de la voz')}
            </p>
            <div className="flex gap-2">
              {[
                { rate: 0.8, label: t('settings_voice_rate_slow', 'Lenta') },
                { rate: 1.0, label: t('settings_voice_rate_normal', 'Normal') },
              ].map(opt => {
                const on = soundPrefs.voiceRate === opt.rate;
                return (
                  <button
                    key={opt.rate}
                    onClick={() => patchSound({ voiceRate: opt.rate })}
                    style={{
                      padding: '7px 16px', borderRadius: 99, border: 0, cursor: 'pointer',
                      background: on ? J.ink : J.paper,
                      color: on ? J.paperHi : J.inkSoft,
                      fontSize: '0.78125rem', fontWeight: 700,
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <p style={{ margin: '8px 0 0', fontSize: '0.6875rem', color: J.mute }}>
              {t('settings_voice_rate_hint', 'Afecta a la pronunciación leída por voz (TTS).')}
            </p>
          </div>
          <div className="px-4 pb-4"><button onClick={previewVoice} disabled={voicePreview === 'playing'} className="rounded-xl px-4 py-3 text-sm font-semibold" style={{ background: J.jadeBg, color: J.jadeDeep }}>{t(voicePreview === 'playing' ? 'settings_voice_playing' : 'settings_voice_preview')}</button>
            <p className="text-xs mt-2" style={{ color: J.inkSoft }}>你好！今天我们一起学习中文。</p>
            {voicePreview === 'unavailable' && <p role="status" className="text-xs mt-2">{t('settings_voice_unavailable')}</p>}
          </div>
        </JCard>

        {/* ─── Cuenta ─────────────────────────────────────────────────── */}
        </section>
        <section id="settings-account" className="settings-group" aria-labelledby="settings-title-account"><h2 id="settings-title-account" className="settings-group-title">{t('settings_group_account')}</h2>

          <JCard padding="18px"><h3 className="font-bold mb-2" style={{ color: J.ink }}>{t('settings_storage_status')}</h3>
            <p className="text-sm" style={{ color: J.inkSoft }}>{t(mode === 'google' ? 'settings_storage_cloud' : 'settings_storage_local')}</p>
            {mode === 'google' && <>
              <p role="status" className="text-sm mt-2">{t(!online ? 'settings_sync_offline' : 'settings_sync_' + sync.status)}</p>
              <p className="text-xs mt-2">{sync.lastSuccess ? t('settings_sync_last', { date: new Date(sync.lastSuccess).toLocaleString(i18n.language) }) : t('settings_sync_never')}</p>
              <button onClick={() => pushSnapshot()} disabled={!online || sync.status === 'syncing'} className="mt-3 rounded-xl px-3 py-2 text-sm font-semibold" style={{ background: J.jadeBg, color: J.jadeDeep }}>{t('settings_sync_now')}</button>
            </>}
          </JCard>
        <JSection label={t('settings_section_account', 'Cuenta')} cn="账户" />
        <JCard padding="14px 18px">
          {mode === 'google' && (
            <>
              {user?.email && (
                <p style={{
                  margin: '0 0 10px', fontSize: '0.78125rem', color: J.mute,
                  fontWeight: 600, textAlign: 'center', wordBreak: 'break-all',
                }}>
                  {user.email}
                </p>
              )}
              <button
                disabled={deleting} onClick={signOut}
                style={{
                  width: '100%', padding: '12px 16px', borderRadius: 14,
                  border: `1px solid ${J.sandBg}`, background: 'transparent',
                  color: J.sandDeep, fontSize: '0.875rem', fontWeight: 700, cursor: 'pointer',
                }}
              >
                {t('settings_sign_out', 'Cerrar sesión')}
              </button>

            </>
          )}
          {mode === 'guest' && (
            <>
              <p style={{
                margin: '0 0 12px', fontSize: '0.78125rem', color: J.inkSoft,
                fontWeight: 500, textAlign: 'center', lineHeight: 1.45,
              }}>
                {t(
                  'settings_guest_explanation',
                  'Estás como invitado. Guarda tu progreso en la nube para no perderlo y poder seguir desde otro dispositivo.',
                )}
              </p>
              <button
                onClick={async () => {
                  if (migrating) return;
                  setMigrating(true);
                  try { await migrateGuestToGoogle(); }
                  finally { setMigrating(false); }
                }}
                disabled={migrating}
                style={{
                  width: '100%', padding: '12px 16px', borderRadius: 14, border: 0,
                  background: J.jade, color: J.onAccent,
                  fontSize: '0.875rem', fontWeight: 700, cursor: migrating ? 'default' : 'pointer',
                  opacity: migrating ? 0.6 : 1,
                  boxShadow: '0 4px 12px -4px rgba(31,74,51,0.4)',
                }}
              >
                {migrating
                  ? t('settings_save_cloud_busy', 'Conectando…')
                  : t('settings_save_cloud', 'Guardar progreso en la nube')}
              </button>
            </>
          )}
        </JCard>

        {/* ─── Datos ────────────────────────────────────────────────────── */}
        <JSection label={t('settings_data')} cn="数据" />
        <JCard padding="14px 18px">
          {/* Backup local: exportar/importar el progreso a un archivo JSON.
              Clave para invitados (sin nube): si borran datos del navegador
              lo pierden todo. */}
          <div className="flex gap-2" style={{ marginBottom: 12 }}>
            <button
              onClick={downloadBackup}
              style={{
                flex: 1, padding: '12px 10px', borderRadius: 14,
                border: `1px solid ${J.hair}`, background: J.paperHi,
                color: J.ink, fontSize: '0.84375rem', fontWeight: 700, cursor: 'pointer',
              }}
            >
              ⬇ {t('settings_export', 'Exportar progreso')}
            </button>
            <button
              onClick={() => importInputRef.current?.click()}
              disabled={importBusy}
              style={{
                flex: 1, padding: '12px 10px', borderRadius: 14,
                border: `1px solid ${J.hair}`, background: J.paperHi,
                color: J.ink, fontSize: '0.84375rem', fontWeight: 700, cursor: 'pointer',
              }}
            >
              ⬆ {t('settings_import', 'Importar progreso')}
            </button>
            <input
              ref={importInputRef}
              type="file"
              aria-label={t('settings_import')}
              accept=".json,application/json"
              onChange={handleImportFile}
              style={{ display: 'none' }}
            />
          </div>
          {pendingBackup && (
            <section className="mb-3 space-y-3 rounded-xl border border-[var(--hair)] bg-[var(--paper)] p-3"
              aria-labelledby="settings-backup-review">
              <h3 id="settings-backup-review" ref={backupReviewRef} tabIndex={-1} className="font-semibold">
                {t('settings_backup_review')}
              </h3>
              <dl className="space-y-1 break-words text-sm">
                <div><dt className="inline font-semibold">{t('settings_backup_date')} </dt>
                  <dd className="inline">{pendingBackup.date ? new Intl.DateTimeFormat(i18n.resolvedLanguage || i18n.language,
                    { dateStyle: 'medium', timeStyle: 'short' }).format(pendingBackup.date) : '—'}</dd></div>
                <div><dt className="inline font-semibold">{t('settings_backup_profile')} </dt>
                  <dd className="inline">{pendingBackup.name || '—'}</dd></div>
              </dl>
              <p className="text-sm">{t(mode === 'google' ? 'settings_backup_replace_cloud' : 'settings_backup_replace')}</p>
              <ul className="list-disc pl-5 text-sm">
                {pendingBackup.groups.map(group => <li key={group}>{t(`settings_backup_group_${group}`)}</li>)}
              </ul>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => setPendingBackup(null)} disabled={importBusy}
                  className="min-h-11 rounded-xl border border-[var(--hair)] px-4 font-semibold">{t('settings_cancel')}</button>
                <button type="button" onClick={confirmImport} disabled={importBusy}
                  className="min-h-11 rounded-xl bg-[var(--jade)] px-4 font-semibold text-[var(--on-accent)]">{t('settings_backup_confirm')}</button>
              </div>
            </section>
          )}
          {importMsg && (
            <p role="status" style={{
              fontSize: '0.78125rem', textAlign: 'center', marginBottom: 12,
              color: importMsg.ok ? J.jadeDeep : J.redDeep, fontWeight: 600,
            }}>
              {importMsg.text}
            </p>
          )}
        </JCard>

        {/* ─── Actualizaciones ─────────────────────────────────────────── */}
        <JSection label={t('settings_section_updates', 'Actualizaciones')} cn="更新" />
        <JCard padding="14px 18px">
          <p style={{
            margin: '0 0 12px', fontSize: '0.78125rem', color: J.inkSoft,
            fontWeight: 500, textAlign: 'center', lineHeight: 1.45,
          }}>
            {updateCheckHint}
          </p>
          <button
            onClick={handleCheckUpdate}
            disabled={updateCheck === 'checking'}
            style={{
              width: '100%', padding: '14px 18px', borderRadius: 14, border: 0,
              background: J.jade, color: J.onAccent,
              fontSize: '0.875rem', fontWeight: 700,
              cursor: updateCheck === 'checking' ? 'default' : 'pointer',
              opacity: updateCheck === 'checking' ? 0.6 : 1,
              boxShadow: '0 4px 12px -4px rgba(31,74,51,0.4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
              <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
              <path d="M16 16h5v5" />
            </svg>
            {updateCheck === 'checking'
              ? t('settings_update_checking', 'Buscando…')
              : t('settings_update_button', 'Buscar actualización')}
          </button>
        </JCard>

        {/* ─── Ayuda y comentarios (mailto, sin backend) ─────────────────── */}
        <JSection label={t('settings_section_feedback', 'Ayuda y comentarios')} cn="反馈" />
        <JCard padding="14px 18px">
          <p style={{
            margin: '0 0 12px', fontSize: '0.78125rem', color: J.inkSoft,
            fontWeight: 500, textAlign: 'center', lineHeight: 1.45,
          }}>
            {t('settings_feedback_hint', 'Cuéntanos qué falla o qué te gustaría ver.')}
          </p>
          <a
            href={`mailto:reciozgame@gmail.com?subject=${encodeURIComponent(`HanyuPath ${APP_VERSION} — feedback`)}`}
            style={{
              width: '100%', padding: '14px 18px', borderRadius: 14, border: 0,
              background: J.ink, color: J.paperHi,
              fontSize: '0.875rem', fontWeight: 700, textDecoration: 'none', cursor: 'pointer',
              boxShadow: '0 4px 12px -4px rgba(28,24,19,0.35)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect width="20" height="16" x="2" y="4" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
            {t('settings_feedback_button', 'Enviar tu comentario')}
          </a>
        </JCard>

        {/* ─── Acerca de (footer compacto) ────────────────────────────── */}
        </section>
        <section className="settings-group" aria-labelledby="settings-danger-title"><h2 id="settings-danger-title" className="settings-group-title">{t('settings_danger_actions')}</h2>
          <JCard padding="18px">
          {!showResetConfirm ? (
            <button
              onClick={() => setShowResetConfirm(true)}
              style={{
                width: '100%', padding: '12px 16px', borderRadius: 14,
                border: `1px solid ${J.sandBg}`, background: 'transparent',
                color: J.sandDeep, fontSize: '0.875rem', fontWeight: 700, cursor: 'pointer',
              }}
            >
              {t('settings_reset')}
            </button>
          ) : (
            <div className="space-y-3">
              <p style={{ fontSize: '0.875rem', color: J.ink, textAlign: 'center' }}>{t('settings_reset_confirm')}</p>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowResetConfirm(false)}
                  style={{
                    flex: 1, padding: '12px', borderRadius: 99, border: `1px solid ${J.hair}`,
                    background: J.paperHi, color: J.ink, fontSize: '0.875rem', fontWeight: 700, cursor: 'pointer',
                  }}
                >
                  {t('settings_cancel')}
                </button>
                <button
                  onClick={handleReset}
                  style={{
                    flex: 1, padding: '12px', borderRadius: 99, border: 0,
                    background: J.red, color: J.onAccent, fontSize: '0.875rem', fontWeight: 700, cursor: 'pointer',
                    boxShadow: '0 4px 12px -4px rgba(200,57,47,0.5)',
                  }}
                >
                  {t('settings_confirm_reset')}
                </button>
              </div>
            </div>
          )}

            {mode === 'google' && <>
              {/* Eliminar cuenta y todos los datos (requisito de Google Play).
                  Doble confirmación: primero desplegar, luego confirmar. */}
              {!showDeleteConfirm ? (
                <button
                  onClick={() => { setDeleteFailed(false); setShowDeleteConfirm(true); }}
                  style={{
                    width: '100%', marginTop: 10, padding: '10px 16px', borderRadius: 14,
                    border: 0, background: 'transparent',
                    color: J.mute, fontSize: '0.78125rem', fontWeight: 700, cursor: 'pointer',
                  }}
                >
                  {t('settings_delete_account', 'Eliminar cuenta y datos')}
                </button>
              ) : (
                <div className="space-y-3" style={{ marginTop: 12 }}>
                  {deleteFailed && <p role="alert">{t('settings_delete_failed')}</p>}
                  <p style={{ fontSize: '0.8125rem', color: J.redDeep, textAlign: 'center', fontWeight: 600, lineHeight: 1.45 }}>
                    {t('settings_delete_account_confirm',
                      'Se borrará tu progreso de la nube, tus amistades y tu cuenta. Esto no se puede deshacer. ¿Seguro?')}
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setShowDeleteConfirm(false)}
                      disabled={deleting}
                      style={{
                        flex: 1, padding: '12px', borderRadius: 99, border: `1px solid ${J.hair}`,
                        background: J.paperHi, color: J.ink, fontSize: '0.875rem', fontWeight: 700, cursor: 'pointer',
                      }}
                    >
                      {t('settings_cancel')}
                    </button>
                    <button
                      onClick={handleDeleteAccount}
                      disabled={deleting}
                      style={{
                        flex: 1, padding: '12px', borderRadius: 99, border: 0,
                        background: J.red, color: J.onAccent, fontSize: '0.875rem', fontWeight: 700,
                        cursor: deleting ? 'default' : 'pointer', opacity: deleting ? 0.6 : 1,
                        boxShadow: '0 4px 12px -4px rgba(200,57,47,0.5)',
                      }}
                    >
                      {deleting
                        ? t('settings_delete_account_busy', 'Borrando…')
                        : t('settings_delete_account_do', 'Borrar todo')}
                    </button>
                  </div>
                </div>
              )}
            </>}
          </JCard>
        </section>
        <UsageAnalyticsSetting />
        <p style={{
          marginTop: 18, textAlign: 'center', fontSize: '0.71875rem',
          color: J.mute, fontWeight: 500, letterSpacing: '0.02em',
        }}>
          {APP_NAME} · {APP_VERSION} · {t('settings_words_included')}: {totalWords}
          {' · '}
          <a
            href={assetUrl('privacidad.html')}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: J.mute, textDecoration: 'underline' }}
          >
            {t('settings_privacy_link', 'Privacidad')}
          </a>
        </p>
      </div>

      {showPicker && (
        <AvatarPicker
          currentId={profile.avatarId}
          gender={profile.gender}
          onSelect={handleAvatarChange}
          onClose={() => setShowPicker(false)}
        />
      )}
    </div>
  );
}
