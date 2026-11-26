// src/components/SettingsScreen.test.jsx
// Ajustes son, casi todos, preferencias que se guardan en localStorage vía
// utils dedicados (theme.js, fontScale.js, highContrast.js, soundPrefs.js,
// gameIntroPrefs.js, streak.js). El riesgo real aquí es "el toggle se ve bien
// pero no persiste" — así que cada test comprueba el estado real guardado,
// no solo el aria-pressed visual.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';
import '@/i18n';

vi.mock('@/context/AuthContext.jsx', () => ({
  useAuth: () => ({
    mode: 'guest', user: null,
    signOut: vi.fn(), migrateGuestToGoogle: vi.fn(),
    pushSnapshot: vi.fn(), deleteAccount: vi.fn(),
  }),
}));

import SettingsScreen from './SettingsScreen.jsx';
import { getThemePref } from '@/utils/theme.js';
import { getFontScalePref } from '@/utils/fontScale.js';
import { getHighContrast } from '@/utils/highContrast.js';
import { getSoundPrefs } from '@/utils/soundPrefs.js';
import { getStreak } from '@/utils/streak.js';
import { introsEnabled } from '@/utils/gameIntroPrefs.js';
import { getMotionPref, getLearningPrefs } from '@/utils/learningPrefs.js';
import { STORAGE_KEYS } from '@/utils/storageKeys.js';

function setup(overrides = {}) {
  const props = {
    userName: 'Tester',
    onUserNameChange: vi.fn(),
    onProgressChange: vi.fn(),
    allCharacters: [],
    onBack: vi.fn(),
    ...overrides,
  };
  render(<SettingsScreen {...props} />);
  return props;
}

beforeEach(() => {
  localStorage.clear();
});

// El interruptor de PrefToggle (alto contraste, efectos, minijuegos) no
// tiene nombre accesible propio — el texto vive en un <p> hermano, fuera del
// <button> (solo lleva el "pomo" decorativo dentro). Se localiza por el
// texto de su etiqueta y se sube al contenedor de la fila para encontrarlo.
function prefToggleFor(labelText) {
  return screen.getByText(labelText).closest('div').parentElement.querySelector('button');
}

afterEach(() => cleanup());

describe('SettingsScreen — persistencia de preferencias', () => {
  it('guarda movimiento reducido y ayudas de lectura desde sus bloques', () => {
    setup();
    fireEvent.click(screen.getByRole('button', { name: 'Reduce motion' }));
    expect(getMotionPref()).toBe('reduced');
    const reading = screen.getByRole('region', { name: 'Learning' });
    const pinyin = within(reading).getByText('Pinyin').parentElement;
    fireEvent.click(within(pinyin).getByRole('button', { name: 'Reveal on tap' }));
    expect(getLearningPrefs().pinyin).toBe('tap');
  });
  it('agrupa controles y deja el reinicio en un bloque separado', () => {
    setup();
    expect(screen.getByRole('navigation', { name: 'Settings sections' })).toBeTruthy();
    expect(screen.getByText(/Your progress is stored only on this device/)).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Reset or delete data' })).toBeTruthy();
  });
  it('cambiar el tema a "Dark" persiste en localStorage', () => {
    setup();
    expect(getThemePref()).toBe('light'); // valor por defecto
    fireEvent.click(screen.getByRole('button', { name: /dark/i }));
    expect(getThemePref()).toBe('dark');
  });

  it('cambiar el tamaño de texto a "Large" persiste', () => {
    setup();
    const preview = within(screen.getByRole('region', { name: 'Appearance and accessibility' })).getByRole('figure');
    expect(preview.textContent).toContain('你好，你最近怎么样？');
    expect(getFontScalePref()).toBe('normal');
    fireEvent.click(screen.getByRole('button', { name: /^large$/i }));
    expect(getFontScalePref()).toBe('large');
    expect(preview.textContent).toContain('Nǐ hǎo, nǐ zuìjìn zěnmeyàng?');
    expect(preview.textContent).toContain('Hi, how have you been lately?');
  });

  it('previsualiza pinyin y traducción de forma independiente', () => {
    setup();
    const reading = within(screen.getByRole('region', { name: 'Learning' }));
    const preview = within(reading.getByRole('figure'));
    for (const label of ['Pinyin', 'Translation']) {
      const preference = within(reading.getByText(label, { exact: true }).parentElement);
      fireEvent.click(preference.getByRole('button', { name: 'Reveal on tap' }));
    }
    expect(preview.getByText('你好，你最近怎么样？')).toBeTruthy();
    expect(preview.queryByText('Nǐ hǎo, nǐ zuìjìn zěnmeyàng?')).toBeNull();
    expect(preview.queryByText('Hi, how have you been lately?')).toBeNull();
    fireEvent.click(preview.getByRole('button', { name: 'Show pinyin' }));
    expect(preview.getByText('Nǐ hǎo, nǐ zuìjìn zěnmeyàng?')).toBeTruthy();
    expect(preview.queryByText('Hi, how have you been lately?')).toBeNull();
    fireEvent.click(preview.getByRole('button', { name: 'Show translation' }));
    expect(preview.getByText('Hi, how have you been lately?')).toBeTruthy();
  });

  it('el toggle de alto contraste persiste al activarlo y desactivarlo', () => {
    setup();
    expect(getHighContrast()).toBe(false);
    const toggle = prefToggleFor('High contrast');
    fireEvent.click(toggle);
    expect(getHighContrast()).toBe(true);
    fireEvent.click(toggle);
    expect(getHighContrast()).toBe(false);
  });

  it('el toggle de efectos de sonido persiste', () => {
    setup();
    expect(getSoundPrefs().effects).toBe(true); // por defecto activado
    fireEvent.click(prefToggleFor('Sound effects'));
    expect(getSoundPrefs().effects).toBe(false);
  });

  it('cambiar la velocidad de voz a "Normal" (1.0) persiste', () => {
    setup();
    expect(getSoundPrefs().voiceRate).toBe(0.8); // "Lenta" por defecto
    // "Normal" también es el nombre de un preset de meta diaria y de tamaño
    // de texto — se acota al bloque de "Voice speed".
    const voiceSection = screen.getByText('Voice speed').closest('div');
    fireEvent.click(within(voiceSection).getByRole('button', { name: /^normal$/i }));
    expect(getSoundPrefs().voiceRate).toBe(1.0);
  });

  it('cambiar la meta diaria actualiza el XP guardado en el streak', () => {
    setup();
    fireEvent.click(screen.getByRole('button', { name: /200 xp/i }));
    expect(getStreak().dailyGoal).toBe(200);
  });

  it('desactivar las explicaciones de minijuegos persiste', () => {
    setup();
    expect(introsEnabled()).toBe(true);
    fireEvent.click(prefToggleFor('Game explanations'));
    expect(introsEnabled()).toBe(false);
  });

  it('editar el nick y perder el foco llama a onUserNameChange con el valor recortado', () => {
    const props = setup();
    const input = screen.getByDisplayValue('Tester');
    fireEvent.change(input, { target: { value: '  Nuevo Nombre  ' } });
    fireEvent.blur(input);
    expect(props.onUserNameChange).toHaveBeenCalledWith('Nuevo Nombre');
  });

  it('el botón atrás llama a onBack', () => {
    const props = setup();
    fireEvent.click(screen.getByRole('button', { name: /profile/i }));
    expect(props.onBack).toHaveBeenCalledTimes(1);
  });
});

it('revisa y permite cancelar una copia antes de confirmar la restauración', async () => {
  localStorage.setItem(STORAGE_KEYS.USERNAME, 'Tester');
  localStorage.setItem(STORAGE_KEYS.PROGRESS, '{"lesson_1":{}}');
  setup();
  const file = { text: async () => JSON.stringify({ app: 'aprende-chino', exportedAt: '2026-11-24T15:00:00Z', data: {
    [STORAGE_KEYS.USERNAME]: 'Ana', [STORAGE_KEYS.PROGRESS]: '{"lesson_2":{}}',
  } }) };
  const selectBackup = () => fireEvent.change(screen.getByLabelText('Import progress'), { target: { files: [file] } });
  selectBackup();
  const preview = within(await screen.findByRole('region', { name: 'Review backup' }));
  expect(preview.getByText('Ana')).toBeTruthy();
  expect(preview.getByText(/Nov.*24.*2026/i)).toBeTruthy();
  expect(preview.getByText('Progress, history and other learning data')).toBeTruthy();
  expect(localStorage.getItem(STORAGE_KEYS.USERNAME)).toBe('Tester');
  expect(localStorage.getItem(STORAGE_KEYS.PROGRESS)).toBe('{"lesson_1":{}}');
  fireEvent.click(preview.getByRole('button', { name: 'Cancel' }));
  expect(screen.queryByRole('region', { name: 'Review backup' })).toBeNull();
  expect(localStorage.getItem(STORAGE_KEYS.USERNAME)).toBe('Tester');

  selectBackup();
  const confirm = await screen.findByRole('button', { name: 'Restore backup' });
  vi.useFakeTimers();
  try {
    fireEvent.click(confirm);
    expect(localStorage.getItem(STORAGE_KEYS.USERNAME)).toBe('Ana');
    expect(localStorage.getItem(STORAGE_KEYS.PROGRESS)).toBe('{"lesson_2":{}}');
    expect(screen.getByText(/Progress imported/)).toBeTruthy();
  } finally {
    vi.clearAllTimers();
    vi.useRealTimers();
  }
});
