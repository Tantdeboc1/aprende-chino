import { test, expect } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

async function openFlashcards(page, words) {
  await page.addInitScript(() => {
    localStorage.setItem('aprende-chino-auth-mode', 'guest');
    localStorage.setItem('aprende-chino-username', 'Prueba');
    localStorage.setItem('aprende-chino-theme', 'dark');
    localStorage.setItem('i18nextLng', 'es');
  });
  await page.route(/\/data\/libro-data\.json(?:\?|$)/, route => route.fulfill({ json: {
    lessons: [{ lesson: 1, titleZh: '一', titleEs: 'Lección 1', words }],
  } }));
  await page.goto('/#/vocabulary-writing');
  const update = page.getByRole('dialog', { name: 'Actualización instalada' });
  await update.getByRole('button', { name: 'Cerrar', exact: true }).first().click();
}

async function drawOne(page, touch) {
  await expect(page.getByRole('button', { name: 'Mostrar el siguiente trazo' })).toBeVisible();
  const canvas = page.locator('svg[width="220"][height="220"]');
  await canvas.scrollIntoViewIfNeeded();
  const points = await canvas.locator('g[transform]').first().evaluate(group => {
    const transform = group.getScreenCTM();
    return [[121, 393], [193, 372], [417, 402], [827, 434], [920, 401]].map(([x, y]) => {
      const point = new DOMPoint(x, y).matrixTransform(transform);
      return { x: point.x, y: point.y };
    });
  });
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [points[0]] });
  for (const point of points.slice(1)) {
    await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [point] });
  }
  await expect(canvas.locator('path[stroke-linejoin="round"]')).toHaveAttribute('stroke', 'rgba(241,234,217,1)');
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

test('las flashcards aceptan todos los hanzi de una ficha con paréntesis en modo oscuro', async ({ page }) => {
  await openFlashcards(page, [{ char: '（一）一', pinyin: 'yi1 yi1', meaning: 'dos unos' }, { char: 'A', pinyin: '', meaning: 'a' }]);
  // Vite compacta este color a hex con alfa en producción.
  await page.locator('html').evaluate(element => element.style.setProperty('--hair', '#ffffff17'));
  await page.getByRole('button', { name: /empezar/i }).click();
  const touch = await page.context().newCDPSession(page);
  await expect(page.getByText('Carácter 1 de 2')).toBeVisible();
  await drawOne(page, touch);
  await expect(page.getByText('Carácter 2 de 2')).toBeVisible();
  await drawOne(page, touch);
  await expect(page.getByText('¡Correcto!', { exact: true })).toBeVisible();
  await expect(page.getByText('（一）一', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Ver resultados' }).click();
  await expect(page.getByText('100%', { exact: true })).toBeVisible();
});

test('las flashcards aceptan traducciones del temario con notas o alternativas', async ({ page }) => {
  await openFlashcards(page, [{ char: '您', pinyin: 'nin2', meaning: 'usted (formal)' }, { char: '是', pinyin: 'shi4', meaning: 'ser; es/soy/son' }]);
  await page.getByRole('button', { name: /chino → castellano/i }).click();
  await page.getByRole('button', { name: /empezar/i }).click();
  const answer = page.getByRole('textbox', { name: 'Escribe el significado en castellano' });
  const words = { 您: 'usted', 是: 'soy' };
  for (const next of ['Siguiente palabra', 'Ver resultados']) {
    const word = await page.getByText(/^(您|是)$/).textContent();
    await answer.fill(words[word]);
    await answer.press('Enter');
    await expect(page.getByText('¡Correcto!', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: next }).click();
  }
  await expect(page.getByText('100%', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Jugar de nuevo' }).click();
  await expect(answer).toHaveValue('');
  await answer.fill('inventado');
  await page.getByRole('button', { name: 'Comprobar' }).click();
  await expect(page.getByText('La respuesta era', { exact: true })).toBeVisible();
});
