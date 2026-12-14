import { test, expect } from '@playwright/test';
async function register(page) {
  await page.goto('/');
  await page.getByRole('button', { name: /invitado/i }).click({ timeout: 15_000 });

  await page.getByPlaceholder(/cómo te llamas/i).fill('Tester Minijuego');
  await page.getByRole('button', { name: /siguiente/i }).click();
  await page.getByRole('button', { name: /hombre/i }).click();
  await page.getByRole('button', { name: /siguiente/i }).click();
  await page.locator('button:has(img)').first().click();
  await page.getByRole('button', { name: /siguiente/i }).click();
  await page.getByRole('button', { name: /comenzar/i }).click();
}

test('los temas 9 y 10 abren su introducción, vocabulario e historias', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await register(page);
  await page.getByRole('button', { name: 'Saltar y explorar', exact: true }).click();
  await page.getByRole('button', { name: /saltar tutorial/i }).click();
  for (const n of [9, 10]) {
    await page.getByRole('button', { name: new RegExp('Lección ' + n + '\\b') }).click();
    await expect(page.getByRole('button', { name: /^vocabulario \(/i })).toBeVisible();
    const tab = name => page.getByRole('button', { name, exact: true }).click();
    await tab('Gramática');
    await page.getByRole('button', { name: n === 9 ? /结 可能/ : /结 是不是/ }).click();
    await expect(page.getByText(n === 9 ? '他可能不来。' : '你明天走，是吗？', { exact: true })).toBeVisible();
    await tab('Cultura');
    await expect(page.getByText(n === 9 ? 'Bicicletas compartidas' : '¿Quién invita?', { exact: true })).toBeVisible();
    await tab('Introducción');
    await page.getByRole('button', { name: /leer la historia completa/i }).click();
    await expect(page).toHaveURL(new RegExp('#/stories/t' + n + '-h1$'));
    await expect(page.getByRole('button', { name: /empezar historia/i })).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(new RegExp('#/lesson/' + n + '$'));
    await tab('← Inicio');
  }
  expect(errors).toEqual([]);
});
