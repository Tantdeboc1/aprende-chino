import { describe, expect, it } from 'vitest';
import { normalizeColor, resolveColor } from './tokens.js';

describe('resolveColor', () => {
  it('nunca devuelve una variable CSS sin resolver', () => {
    expect(resolveColor('var(--jade)')).not.toBe('var(--jade)');
    expect(resolveColor('var(--jade)')).toMatch(/^(#|rgb|hsl)/);
  });

  it('conserva colores literales', () => {
    expect(resolveColor('#123456')).toBe('#123456');
  });
});

describe('normalizeColor', () => {
  // El build minificado convierte rgba(...,0.1) en #rrggbbaa y HanziWriter
  // lanza «Invalid color» con ese formato: debe salir como rgba().
  it('convierte hex de 8 dígitos a rgba()', () => {
    expect(normalizeColor('#1c18131a')).toBe('rgba(28, 24, 19, 0.102)');
    expect(normalizeColor('#ff000080')).toBe('rgba(255, 0, 0, 0.502)');
  });

  it('convierte hex corto con alfa a rgba()', () => {
    expect(normalizeColor('#f008')).toBe('rgba(255, 0, 0, 0.533)');
  });

  it('deja intactos los formatos que HanziWriter ya entiende', () => {
    expect(normalizeColor('#123456')).toBe('#123456');
    expect(normalizeColor('rgba(28, 24, 19, 0.1)')).toBe('rgba(28, 24, 19, 0.1)');
    expect(normalizeColor('rgb(1, 2, 3)')).toBe('rgb(1, 2, 3)');
  });
});
