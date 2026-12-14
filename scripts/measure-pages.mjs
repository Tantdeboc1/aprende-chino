// Run after the production build. Uses a new, unsigned local Chromium profile.
import { preview } from 'vite';
import { chromium } from '@playwright/test';
import { performance } from 'node:perf_hooks';

const base = '/aprende-chino/';
const server = await preview({base, preview:{host:'127.0.0.1',port:4321,strictPort:true}});
let browser;
try {
  browser = await chromium.launch();
  const context = await browser.newContext({locale:'es-ES',viewport:{width:360,height:800},isMobile:true,hasTouch:true});
  const page = await context.newPage();
  const client = await context.newCDPSession(page);
  await client.send('Performance.enable');
  await client.send('Network.enable');
  const bytes = new Map();
  const remote = new Set();
  client.on('Network.loadingFinished', e=>bytes.set(e.requestId,e.encodedDataLength));
  context.on('request', request=>{
    const url = new URL(request.url());
    if(url.protocol==='https:') remote.add(url.hostname);
  });
  const total = () => [...bytes.values()].reduce((a,b)=>a+b,0);
  const heap = async () => {
    await client.send('HeapProfiler.collectGarbage');
    return (await client.send('Performance.getMetrics')).metrics.find(m=>m.name==='JSHeapUsedSize').value;
  };
  const button = name=>page.getByRole('button',{name});
  const start = performance.now();
  await page.goto('http://127.0.0.1:4321'+base);
  await button(/invitado/i).first().waitFor();
  const loginMs = Math.round(performance.now()-start);
  const loginBytes = total();
  await button(/invitado/i).first().click();
  await page.getByText('Prueba una frase antes de empezar').click();
  await button(/^你好吗$/).click();
  await button('Estudiar como invitado').waitFor();
  const firstAnswerMs = Math.round(performance.now()-start);
  await button('Estudiar como invitado').click();
  await button(/^Vocabulario \(/).waitFor();
  await page.evaluate(async()=>{ await navigator.serviceWorker.ready; });
  const open = async hash=>{
    await page.evaluate(h=>{ location.hash=h; },hash);
    await page.waitForFunction(h=>location.hash===h,hash);
    await page.waitForTimeout(300);
  };
  const cycle = async () => {
    await open('#/stories/t9-h1');
    await button(/Empezar historia/i).waitFor();
    await open('#/review');
    await button(/Empezar historia/i).waitFor({state:'detached'});
    await open('#/home');
    await button(/Lección 9/).first().waitFor();
  };
  await cycle();
  const warmBytes=total(), before=await heap();
  for(let i=0;i<10;i++) await cycle();
  const after=await heap();
  const usage = await page.evaluate(async()=>({
    storageBytes:(await navigator.storage.estimate()).usage,
    horizontalOverflow:document.documentElement.scrollWidth>innerWidth,
  }));
  console.log(JSON.stringify({loginMs,loginBytes,firstAnswerMs,warmBytes,cycleBytes:total()-warmBytes,
    before,after,...usage,remoteHosts:[...remote]},null,2));
} finally {
  await browser?.close();
  server.httpServer.close();
}
