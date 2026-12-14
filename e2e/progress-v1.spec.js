import { test, expect } from '@playwright/test';

test('invitado rápido, prueba por tema, audio opcional e historial', async ({page}) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const button = name => page.getByRole('button',{name,exact:typeof name==='string'});
  await page.goto('/');
  await button(/invitado/i).click();
  await page.getByText('Prueba una frase antes de empezar').click();
  await button('你好').click();
  await expect(page.getByText(/Empieza por 你/)).toBeVisible();
  await button('你好吗').click();
  await button('Estudiar como invitado').click();
  await expect(page).toHaveURL(/#\/lesson\/1$/);
  await page.goto('/#/global-exam');
  await page.reload();
  await button('Quitar selección').click();
  await button('Lección 10').click();
  await button(/Hacer la prueba · 8/).click();
  for(let i=0;i<8;i++){
    await expect(page.getByRole('progressbar')).toHaveAttribute('value',String(i));
    await expect(page.getByRole('progressbar')).toHaveAttribute('max','8');
    if(await button(/Sin audio/).isVisible()){
      await button(/Sin audio/).click();
    } else {
      await page.locator('section progress').locator('..').locator(':scope > button').first().click();
      await button(i===7?'Ver resultado':'Siguiente').click();
    }
  }
  await expect(page.getByText('Sin evaluar · 2')).toBeVisible();
  await page.reload();
  await page.getByText('Historial de pruebas',{exact:true}).click();
  await expect(page.getByText(/Vocabulario \d\/2/)).toBeVisible();
  expect(errors).toEqual([]);
});
