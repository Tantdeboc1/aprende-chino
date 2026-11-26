// src/utils/backup.test.js
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { buildBackup, inspectBackup, restoreBackup } from './backup.js';
import { STORAGE_KEYS } from './storageKeys.js';

beforeEach(() => localStorage.clear());

describe('buildBackup', () => {
  it('incluye solo las claves de usuario presentes', () => {
    localStorage.setItem(STORAGE_KEYS.USERNAME, 'Test');
    localStorage.setItem(STORAGE_KEYS.PROGRESS, '{"1":{}}');
    localStorage.setItem('clave-ajena', 'no debe entrar');
    const b = buildBackup();
    expect(b.app).toBe('aprende-chino');
    expect(b.data[STORAGE_KEYS.USERNAME]).toBe('Test');
    expect(b.data[STORAGE_KEYS.PROGRESS]).toBe('{"1":{}}');
    expect(b.data['clave-ajena']).toBeUndefined();
    expect(b.data[STORAGE_KEYS.STREAK]).toBeUndefined(); // ausente → no se exporta
  });
});

describe('restoreBackup', () => {
  it('revisa una copia sin escribir y describe solo las claves admitidas', () => {
    localStorage.setItem(STORAGE_KEYS.USERNAME, 'Actual');
    const exportedAt = '2026-11-24T15:00:00.000Z';
    const backup = JSON.stringify({ app: 'aprende-chino', exportedAt, data: {
      [STORAGE_KEYS.USERNAME]: 'Ana', [STORAGE_KEYS.FAVORITES]: '[]', otra: 'y',
    } });
    expect(inspectBackup(backup)).toEqual({ name: 'Ana', date: new Date(exportedAt), groups: ['profile', 'favorites'] });
    expect(localStorage.getItem(STORAGE_KEYS.USERNAME)).toBe('Actual');
    expect(localStorage.getItem(STORAGE_KEYS.FAVORITES)).toBeNull();
  });

  it('revierte las escrituras anteriores si se agota el espacio durante la restauración', () => {
    localStorage.setItem(STORAGE_KEYS.USERNAME, 'Actual');
    const setItem = Storage.prototype.setItem;
    const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (key, value) {
      if (key === STORAGE_KEYS.PROGRESS) throw new DOMException('Storage full', 'QuotaExceededError');
      return setItem.call(this, key, value);
    });
    const backup = JSON.stringify({ app: 'aprende-chino', data: {
      [STORAGE_KEYS.USERNAME]: 'Ana', [STORAGE_KEYS.FAVORITES]: '[]', [STORAGE_KEYS.PROGRESS]: '{}',
    } });
    try {
      expect(() => restoreBackup(backup)).toThrow('Storage full');
      expect(localStorage.getItem(STORAGE_KEYS.USERNAME)).toBe('Actual');
      expect(localStorage.getItem(STORAGE_KEYS.FAVORITES)).toBeNull();
    } finally {
      write.mockRestore();
    }
  });

  it('conserva los ejercicios favoritos al exportar y restaurar', () => {
    localStorage.setItem(STORAGE_KEYS.PRACTICE_FAVORITES, JSON.stringify(['tones-ear', 'sov-game']));
    const backup = JSON.stringify(buildBackup());
    localStorage.clear();
    restoreBackup(backup);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.PRACTICE_FAVORITES))).toEqual(['tones-ear', 'sov-game']);
  });
  it('restaura un backup válido (round-trip)', () => {
    localStorage.setItem(STORAGE_KEYS.USERNAME, 'Test');
    localStorage.setItem(STORAGE_KEYS.PROGRESS, '{"1":{"visto":true}}');
    const json = JSON.stringify(buildBackup());
    localStorage.clear();
    const n = restoreBackup(json);
    expect(n).toBe(2);
    expect(localStorage.getItem(STORAGE_KEYS.USERNAME)).toBe('Test');
    expect(localStorage.getItem(STORAGE_KEYS.PROGRESS)).toBe('{"1":{"visto":true}}');
  });

  it('ignora claves fuera de la lista blanca', () => {
    const json = JSON.stringify({
      app: 'aprende-chino',
      data: { [STORAGE_KEYS.USERNAME]: 'X', 'aprende-chino-auth-mode': 'google', otra: 'y' },
    });
    restoreBackup(json);
    expect(localStorage.getItem(STORAGE_KEYS.USERNAME)).toBe('X');
    expect(localStorage.getItem('aprende-chino-auth-mode')).toBeNull(); // solo-local, no restaurable
    expect(localStorage.getItem('otra')).toBeNull();
  });

  it('rechaza JSON inválido', () => {
    expect(() => restoreBackup('no es json')).toThrow('invalid-json');
  });

  it('rechaza backups de otra app o sin data', () => {
    expect(() => restoreBackup('{"app":"otra","data":{}}')).toThrow('invalid-backup');
    expect(() => restoreBackup('{"app":"aprende-chino"}')).toThrow('invalid-backup');
  });

  it('rechaza backups sin claves útiles', () => {
    expect(() => restoreBackup('{"app":"aprende-chino","data":{"x":"y"}}')).toThrow('empty-backup');
  });
});
