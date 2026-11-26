// src/utils/backup.js
// Exportar/importar el progreso del usuario a/desde un archivo JSON.
//
// Pensado sobre todo para el modo invitado: su progreso vive solo en
// localStorage y borrarlo (limpiar datos del navegador) lo pierde todo.
// El backup incluye exactamente las claves de usuario que userStore
// sincroniza con la nube (única fuente de verdad: storageKeys.js).
import { STORAGE_KEYS, SYNCED_EXTRA_KEYS } from './storageKeys.js';
import { APP_VERSION } from './version.js';

const USER_KEYS = [
  STORAGE_KEYS.USERNAME,
  STORAGE_KEYS.PROFILE,
  STORAGE_KEYS.PROGRESS,
  ...SYNCED_EXTRA_KEYS,
];

const BACKUP_GROUPS = {
  profile: [STORAGE_KEYS.USERNAME, STORAGE_KEYS.PROFILE],
  favorites: [STORAGE_KEYS.FAVORITES, STORAGE_KEYS.PRACTICE_FAVORITES],
};

/** Construye el objeto de backup con las claves de usuario presentes. */
export function buildBackup() {
  const data = {};
  for (const k of USER_KEYS) {
    const v = localStorage.getItem(k);
    if (v !== null) data[k] = v; // valores tal cual (strings JSON serializados)
  }
  return {
    app: 'aprende-chino',
    version: APP_VERSION,
    exportedAt: new Date().toISOString(),
    data,
  };
}

/** Descarga el backup como archivo .json. */
export function downloadBackup() {
  const blob = new Blob([JSON.stringify(buildBackup(), null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  // Nombre visible del archivo (marca nueva). OJO: el campo `app` del JSON
  // sigue siendo 'aprende-chino' — es el identificador de compatibilidad.
  a.download = `hanyupath-progreso-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function parseBackup(text) {
  let parsed;
  try { parsed = JSON.parse(text); } catch { throw new Error('invalid-json'); }
  if (!parsed || parsed.app !== 'aprende-chino' || typeof parsed.data !== 'object' || parsed.data === null) {
    throw new Error('invalid-backup');
  }
  const entries = Object.entries(parsed.data)
    .filter(([k, v]) => USER_KEYS.includes(k) && typeof v === 'string');
  if (entries.length === 0) throw new Error('empty-backup');
  return { entries, exportedAt: parsed.exportedAt };
}

/** Lee los datos que se podrán importar sin modificar el progreso actual. */
export function inspectBackup(text) {
  const { entries, exportedAt } = parseBackup(text);
  const data = new Map(entries);
  const groups = Object.keys(BACKUP_GROUPS).filter(group => BACKUP_GROUPS[group].some(key => data.has(key)));
  if (entries.some(([key]) => !BACKUP_GROUPS.profile.includes(key) && !BACKUP_GROUPS.favorites.includes(key))) {
    groups.push('progress');
  }
  const date = typeof exportedAt === 'string' ? new Date(exportedAt) : null;
  return {
    date: date && Number.isFinite(date.getTime()) ? date : null,
    name: data.get(STORAGE_KEYS.USERNAME) || '',
    groups,
  };
}

/** Restaura las claves admitidas y revierte las escrituras si se agota el espacio. */
export function restoreBackup(text) {
  const { entries } = parseBackup(text);
  const before = entries.map(([key]) => [key, localStorage.getItem(key)]);
  let written = 0;
  try {
    for (const [key, value] of entries) {
      localStorage.setItem(key, value);
      written++;
    }
  } catch (error) {
    for (const [key, value] of before.slice(0, written).reverse()) {
      try {
        if (value === null) localStorage.removeItem(key);
        else localStorage.setItem(key, value);
      } catch { /* Storage may have become unavailable. */ }
    }
    throw error;
  }
  return entries.length;
}
