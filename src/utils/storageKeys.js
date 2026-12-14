// src/utils/storageKeys.js
// Registro único de claves de localStorage.
//
// Antes cada módulo definía su propia string ('aprende-chino-progress-v1', …)
// y userStore.js las volvía a listar para sincronizar con la nube y borrar la
// sesión. Un typo en cualquiera de esas copias rompía silenciosamente el
// guardado/borrado de ese subsistema. Con un único origen de verdad eso ya no
// puede pasar: todos importan de aquí.
export const STORAGE_KEYS = {
  // Núcleo de usuario (sincronizados por userStore con la nube)
  USERNAME:         'aprende-chino-username',
  PROFILE:          'aprende-chino-profile',
  PROGRESS:         'aprende-chino-progress-v1',
  STREAK:           'aprende-chino-streak-v1',
  LEVELING:         'aprende-chino-leveling-v1',
  STORY_PROGRESS:   'aprende-chino-story-progress',
  STORY_DRAFT:      'aprende-chino-story-drafts',
  STORY_DRAFT_LEGACY: 'hanyupath_story_draft_t1-h1',
  STORY_DIFFICULTY: 'aprende-chino-story-difficulty',
  CHALLENGES:       'aprende-chino-challenges-v1',
  READING_PROGRESS: 'aprende-chino-reading-progress',
  TEST_DRAFT: 'aprende-chino-test-draft-v1',
  SKILL_PROGRESS: 'aprende-chino-skill-progress-v1',
  MINIGAME_SCORES:  'aprende-chino-minigame-scores',
  FAVORITES:        'aprende-chino-favorites',
  PRACTICE_FAVORITES: 'aprende-chino-practice-favorites',
  DAILY_PROGRESS:   'dailyProgress_v1',
  LEVEL_EXAM:       'aprende-chino-level-exam-v1',
  CEFR_EXAM:        'aprende-chino-cefr-exam-v1',
  LAST_LESSON:      'aprende-chino-last-lesson',
  LAST_LESSON_TAB:  'aprende-chino-last-lesson-tab',

  // Solo locales (no se suben a la nube)
  DAILY_INDEX:      'dailyIndex_v1',
  AUTH_MODE:        'aprende-chino-auth-mode',
  GAME_INTRO_PREFS: 'gameIntroPrefs',
  MUSIC_SETTINGS:   'music-settings',
  SOUND_PREFS:      'aprende-chino-sound-prefs', // efectos, vibración, velocidad voz
  THEME:            'aprende-chino-theme',   // 'light' | 'dark' | 'system'
  FONT_SCALE:       'aprende-chino-font-scale', // 'normal' | 'large' | 'xlarge' (accesibilidad)
  HIGH_CONTRAST:    'aprende-chino-high-contrast', // '1' | '0' (accesibilidad)
  HOME_SECTIONS:    'aprende-chino-home-sections', // qué secciones del Home están abiertas
  NAV_COLLAPSED:    'aprende-chino-nav-collapsed',
  LEARNING_PREFS: 'aprende-chino-learning-prefs',
  MOTION: 'aprende-chino-motion',
  SYNC_STATUS: 'aprende-chino-sync-status',
  TOUR:             'aprende-chino-tour-v1',       // tutorial guiado del primer arranque

  // Prefijo para la caché de datos versionada (se concatena con el nombre)
  DATACACHE_PREFIX: 'aprende-chino-datacache:',
};

// Claves de usuario que userStore sincroniza con la nube y borra al cerrar
// sesión, además de las tres principales (username/profile/progress).
export const SYNCED_EXTRA_KEYS = [
  STORAGE_KEYS.STREAK,
  STORAGE_KEYS.LEVELING,
  STORAGE_KEYS.STORY_PROGRESS,
  STORAGE_KEYS.STORY_DRAFT,
  STORAGE_KEYS.STORY_DRAFT_LEGACY,
  STORAGE_KEYS.STORY_DIFFICULTY,
  STORAGE_KEYS.CHALLENGES,
  STORAGE_KEYS.READING_PROGRESS,
  STORAGE_KEYS.MINIGAME_SCORES,
  STORAGE_KEYS.SKILL_PROGRESS,
  STORAGE_KEYS.FAVORITES,
  STORAGE_KEYS.PRACTICE_FAVORITES,
  STORAGE_KEYS.DAILY_PROGRESS,
  STORAGE_KEYS.LEVEL_EXAM,
  STORAGE_KEYS.CEFR_EXAM,
  STORAGE_KEYS.LAST_LESSON,
  STORAGE_KEYS.LAST_LESSON_TAB,
];
