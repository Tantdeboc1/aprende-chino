import {it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import extras from './hskExtras.json';
import {tr} from './courseText';
import book from '../../public/data/libro-data.json';

it('covers exactly the outstanding CTI entries without touching the 289 clear entries',()=>{
  const audit=readFileSync('docs/hsk-3-0-temas-1-10.csv','utf8').trim().split(/\r?\n/).slice(1).map(s=>s.split(';'));
  expect(audit).toHaveLength(500);
  expect(extras.map(x=>x[0])).toEqual(audit.filter(r=>r[7]!=='Clara').map(r=>Number(r[0])));
  expect(extras.filter(x=>x[0]<=300)).toHaveLength(86);
  expect(extras.filter(x=>x[0]>300)).toHaveLength(125);
  expect(new Set(extras.map(x=>x[1])).size).toBe(11);
  expect(new Set(extras.map(x=>x[4])).size).toBe(extras.length);
  const seen=new Set();
  for(const [id,topic,zh,py,example,meanings] of extras){
    const row=audit[id-1];
    expect([Number(row[0]),row[4].replace(/[12]$/,''),row[5]]).toEqual([id,zh,py]);
    expect(Number.isInteger(topic)&&topic>=0&&topic<=10).toBe(true);
    expect(example).toContain(zh);
    expect(example.length).toBeLessThan(20);
    const translations=tr(meanings);
    expect(seen.has(zh+py+translations.es)).toBe(false);
    seen.add(zh+py+translations.es);
    expect(book.lessons.flatMap(l=>l.words).some(w=>w.char===zh&&w.meaning===translations.es)).toBe(false);
  }
});
it('keeps homographs and the eight doubtful senses distinct',()=>{
  const checks={133:'dónde',187:'asunto',218:'teléfono',278:'buscar',287:'animales',336:'pedir comida',351:'experiencia',364:'billete',357:'gastar',358:'flor'};
  for(const [key,meaning] of Object.entries(checks)){
    expect(extras.find(x=>x[0]===Number(key))[5].split('|')[0]).toContain(meaning);
  }
});
