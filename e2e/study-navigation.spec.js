import { test, expect } from '@playwright/test';

test('las fichas se abren desde Vocabulario y volver nunca muestra el menú antiguo', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /invitado/i }).click();
  await page.getByPlaceholder(/cómo te llamas/i).fill('Tester Estudio');
  await page.getByRole('button', { name: /siguiente/i }).click();
  await page.getByRole('button', { name: /hombre/i }).click();
  await page.getByRole('button', { name: /siguiente/i }).click();
  await page.locator('button:has(img)').first().click();
  await page.getByRole('button', { name: /siguiente/i }).click();
  await page.getByRole('button', { name: /comenzar/i }).click();
  await page.getByRole('button', { name: 'Saltar y explorar', exact: true }).click();
  await page.getByRole('button', { name: /saltar tutorial/i }).click();
  await page.getByRole('button', { name: /lección 1/i }).first().click();
  await page.getByRole('button', { name: /^vocabulario \(/i }).click();
  const flashcards = page.getByRole('button', { name: 'Repasar vocabulario con fichas' });
  await flashcards.click();
  await expect(page.getByText('Página 1 de', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: /^ejercicios$/i }).click();
  await expect(flashcards).toHaveCount(0);
  await page.getByRole('button', { name: /quiz rápido/i }).click();
  await page.getByRole('button', { name: /comenzar quiz/i }).click();
  await page.locator('div.grid.grid-cols-2 button').first().click();
  await expect(page.locator('div.grid.grid-cols-2 button').first()).toBeDisabled();
  await expect(page.getByText('Por qué esta respuesta', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: /volver/i }).click();
  await expect(page.getByRole('button', { name: /^ejercicios$/i })).toBeVisible();
  // El regreso dentro de la app ya consumió la entrada del ejercicio.
  // El siguiente atrás del navegador continúa hacia Inicio.
  await page.goBack();
  await expect(page.getByText('¿Qué aprendemos hoy?')).toBeVisible();
  await expect(page.getByText('Xuéxí - Aprender', { exact: true })).toHaveCount(0);
  await page.goto('/?legacy=1#/exercise');
  await expect(page.getByText('¿Qué aprendemos hoy?')).toBeVisible();
  await expect(page.getByText('Xuéxí - Aprender', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: /continuar donde lo dejaste/i }).click();
  await expect(page.getByRole('button', { name: /quiz rápido/i })).toBeVisible();
});
