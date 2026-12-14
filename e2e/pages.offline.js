import { test, expect } from '@playwright/test';

test('primera lección en español sin recarga previa en línea', async ({ page, context }) => {
  const click = name => page.getByRole('button', { name }).click();
  await page.goto('./');
  await click(/invitado/i);
  await page.getByPlaceholder(/cómo te llamas/i).fill('Estudiante');
  await click(/siguiente/i);
  await click(/hombre/i);
  await click(/siguiente/i);
  await page.locator('button:has(img)').first().click();
  await click(/siguiente/i);
  await click(/comenzar/i);
  await click(/empiezo desde cero/i);
  await click('Empezar esta lección');
  const vocabulary = page.getByRole('button', { name: /^vocabulario \(/i });
  await expect(vocabulary).toBeVisible();
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await context.setOffline(true);
  await page.reload();
  await expect(page).toHaveURL(/\/aprende-chino\/#\/lesson\/1$/);
  await expect(vocabulary).toBeVisible();
  await expect(page.getByText('Gramática', { exact: true }).first()).toBeVisible();
});

for (const [locale, label] of Object.entries({
  'en-US': 'Continue as guest',
  'fr-FR': 'Continuer en tant qu’invité',
  'it-IT': 'Continua come ospite',
  'pt-PT': 'Continuar como convidado',
  'de-DE': 'Als Gast fortfahren',
})) {
  test.describe(locale, () => {
    test.use({ locale });
    test('conserva el idioma de acceso en la primera recarga sin conexión', async ({ context, page }) => {
      await page.goto('./');
      const guest = page.getByRole('button', { name: label });
      await expect(guest).toBeVisible();
      await page.evaluate(async () => { await navigator.serviceWorker.ready; });
      await context.setOffline(true);
      await page.reload();
      await expect(guest).toBeVisible();
    });
  });
}

test('interrupción, cierre y recuperación sin red', async ({page,context}) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const button = name => page.getByRole('button',{name,exact:typeof name==='string'});
  await page.goto('./');
  if (process.env.HANYU_LAB === '1') {
    await expect(page.locator('#lab-id')).toHaveText(/^LAB 1\.0\.0 · [a-f0-9]{16}$/);
    console.log(await page.locator('#lab-id').innerText());
  }
  await button(/invitado/i).click();
  await page.getByText('Prueba una frase antes de empezar').click();
  await button('你好').click();
  await expect(page.getByText(/Empieza por 你/)).toBeVisible();
  await button('你好吗').click();
  await button('Estudiar como invitado').click();
  await expect(page).toHaveURL(/#\/lesson\/1$/);
  await page.goto('./#/global-exam');
  await page.reload();
  await button('Quitar selección').click();
  await button('Lección 10').click();
  await button(/Hacer la prueba · 8/).click();
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  const answer = async wrong => {
    const value = await page.evaluate(wrong => {
      const {round,answers} = JSON.parse(localStorage.getItem('aprende-chino-test-draft-v1'));
      const item = round.items[answers.length];
      return wrong ? item.options.find(v=>v!==item.answer) : item.answer;
    },wrong);
    await page.locator('section progress').locator('..').getByRole('button',{name:value,exact:true}).click();
  };
  const reopen = async () => {
    const url = page.url();
    await page.close();
    page = await context.newPage();
    await page.goto(url);
  };
  for(let i=0;i<8;i++){
    await expect(page.getByRole('progressbar')).toHaveAttribute('value',String(i));
    await expect(page.getByRole('progressbar')).toHaveAttribute('max','8');
    if(i===2){
      await context.setOffline(true);
      await reopen();
      await expect(page.getByRole('progressbar')).toHaveAttribute('value','2',{timeout:5000});
    }
    if(await button(/Sin audio/).isVisible()){
      await button(/Sin audio/).click();
    } else {
      await answer(true);
      if(i>=2 && i<6){
        const feedback = await page.locator('section [role=status] p').innerText();
        await reopen();
        await expect(page.locator('section [role=status] p')).toHaveText(feedback);
      }
      await button(i===7?'Ver resultado':'Siguiente').click();
    }
  }
  await expect(page.getByText('Sin evaluar · 2')).toBeVisible();
  await reopen();
  if (process.env.HANYU_LAB === '1') await expect(page.locator('#lab-id')).toBeVisible();
  await page.getByText('Historial de pruebas',{exact:true}).click();
  await expect(page.getByText(/Vocabulario \d\/2/)).toBeVisible();
  await expect(page.locator('details summary').filter({hasText:'Historial'}).locator('..').locator(':scope > div')).toHaveCount(1);
  await button('Practicar mis errores').click();
  const bar = page.getByRole('progressbar');
  await expect(bar).toBeVisible();
  const count = Number(await bar.getAttribute('max'));
  expect(count).toBeGreaterThanOrEqual(6);
  for(let n=0;n<count;n++){
    await answer(false);
    await button(n===count-1?'Ver resultado':'Siguiente').click();
  }
  await expect(page.getByRole('heading',{name:'100/100'})).toBeVisible();
  await reopen();
  await expect(button('Lección 10')).toHaveAttribute('aria-pressed','true');
  await expect(button('Practicar mis errores')).toHaveCount(0);
  await button(/Hacer la prueba · 8/).click();
  await button('Cancelar prueba').click();
  await reopen();
  await expect(button(/Hacer la prueba · 8/)).toBeVisible();
  await expect(page.getByRole('progressbar')).toHaveCount(0);
  await context.setOffline(false);
  for (const screen of ['review','stories','global-exam']) {
    await page.goto('./#/'+screen);
    await page.reload();
    await expect(page.getByRole('heading').first()).toBeVisible();
    await expect(page).toHaveURL(new RegExp('#/'+screen+'$'));
  }
  expect(errors).toEqual([]);
});
