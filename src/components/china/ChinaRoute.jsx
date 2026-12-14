import {useState} from 'react';
import {useTranslation} from 'react-i18next';
import {tr} from '../../data/courseText';
import {loc} from '../../utils/loc';
import {J} from '../../styles/tokens';
import SpeakButton from '../ui/SpeakButton';

import {stops,direction} from '../../data/chinaStops';
// Short discoveries drawn from the existing province cards.
const facts={
  hubei:tr('En Wuhan se desayunan fideos con sésamo.|Sesame noodles are a Wuhan breakfast.|À Wuhan, on mange des nouilles au sésame au petit déjeuner.|In Wuhan gibt es Sesamnudeln zum Frühstück.|A Wuhan si mangiano noodles al sesamo a colazione.|Em Wuhan comem-se noodles com sésamo ao pequeno-almoço.'),
  sichuan:tr('麻辣 combina picante y hormigueo.|麻辣 combines heat and a tingling sensation.|麻辣 associe piquant et picotements.|麻辣 verbindet Schärfe und Kribbeln.|麻辣 unisce piccantezza e formicolio.|麻辣 combina picante e formigueiro.'),
  yunnan:tr('En Yunnan se cocinan flores comestibles.|Edible flowers feature in Yunnan cooking.|Au Yunnan, on cuisine des fleurs comestibles.|In Yunnan kocht man mit essbaren Blüten.|Nello Yunnan si cucina con fiori commestibili.|Em Yunnan usam-se flores comestíveis na cozinha.'),
  guangdong:tr('点心 es el dim sum de la cocina cantonesa.|点心 is Cantonese dim sum.|点心 désigne les dim sum cantonais.|点心 steht für kantonesisches Dim Sum.|点心 indica il dim sum cantonese.|点心 é o dim sum cantonês.'),
  hunan:tr('湘菜 combina sabores picantes y ahumados.|湘菜 combines spicy and smoky flavours.|湘菜 associe saveurs épicées et fumées.|湘菜 verbindet Schärfe und Raucharomen.|湘菜 unisce sapori piccanti e affumicati.|湘菜 combina sabores picantes e fumados.'),
};
const texts={
  route:tr('Rutas por China|Routes through China|Itinéraires en Chine|Routen durch China|Itinerari in Cina|Rotas pela China'),
  free:tr('Mapa libre|Free map|Carte libre|Freie Karte|Mappa libera|Mapa livre'),
  listen:tr('Escucha y localiza la provincia|Listen and find the province|Écoute et trouve la province|Hören und Provinz finden|Ascolta e trova la provincia|Ouve e encontra a província'),
  locate:tr('Elige la provincia de esta capital|Choose the province of this capital|Trouve la province de cette capitale|Wähle die Provinz dieser Hauptstadt|Scegli la provincia di questo capoluogo|Escolhe a província desta capital'),
  capital:tr('Capital provincial|Provincial capital|Capitale provinciale|Provinzhauptstadt|Capoluogo|Capital provincial'),
  finish:tr('Ruta completada|Route complete|Itinéraire terminé|Route beendet|Percorso completato|Rota concluída'),
  again:tr('Repetir ruta|Repeat route|Refaire le parcours|Route wiederholen|Ripeti percorso|Repetir rota'),
  visit:tr('Descubre|Discover|Découvre|Entdecken|Scopri|Descobre'),
  西:tr('oeste|west|ouest|Westen|ovest|oeste'),
  东:tr('este|east|est|Osten|est|leste'),
  北:tr('norte|north|nord|Norden|nord|norte'),
  南:tr('sur|south|sud|Süden|sud|sul'),
};
export function RouteSwitch({active,onClick}) {
  const {i18n}=useTranslation();
  return <button className="mb-3 rounded-xl px-4 py-3 font-semibold" style={{background:J.jade,color:J.onAccent}} onClick={onClick}>
    {active?'← ':'↗ '}{loc(active?texts.free:texts.route,i18n.language)}
  </button>;
}
export default function ChinaRoute(props) {
  const {MapView,places,details}=props;
  const {i18n,t}=useTranslation();
  const l=k=>loc(texts[k] || facts[k],i18n.language);
  const [step,setStep]=useState(0);
  const [choice,choose]=useState(null);
  const stop=stops[step], prev=stops[step-1];
  const [id,city,py]=stop;
  const dir=prev && direction(prev,stop);
  const target=places[id], info=details?.[id];
  const answer=value=>{if(!choice) choose(value);};
  const line=stops.slice(0,step+(choice?1:0)).map(s=>s[0]);
  const last=step===stops.length-1;
  return <section className="space-y-3 pb-16" style={{color:J.ink}}>
    <h2 className="font-bold">{l('route')} · {step+1}/5</h2>
    <div className="rounded-2xl p-3 space-y-2" style={{background:J.paperHi}}>
      <p>{l(prev?'locate':'listen')}</p>
      <div className="flex flex-wrap gap-2 items-center">
        {prev && <><span>从{prev[1]}</span><strong>往{dir} →</strong><span>{city} · {py}</span></>}
        <SpeakButton className="min-w-11 min-h-11" text={prev?'从'+prev[1]+'往'+dir+'，到'+city:target.cn} size="md"/>
      </div>
      {choice && <div role="status" className="space-y-2">
        <p><strong>{choice===id?'✓':'✗ '+places[choice].cn+' → '} {target.cn} · {target.pinyin}</strong> {info?.name} <SpeakButton text={target.cn}/></p>
        <p>{l('capital')} · {city} {py}</p>
        {prev && <p>{prev[1]} → {dir} · {{北:'běi',南:'nán',西:'xī',东:'dōng'}[dir]} ({l(dir)}) → {city}</p>}
        <p>{l(id)}</p>
        <p>{l('visit')} · {info?.turismo?.[0] || info?.capital || city}</p>
        {last && <strong>{l('finish')}</strong>}
        <button className="rounded-xl block w-full p-3" style={{background:J.jade,color:J.onAccent}}
          onClick={()=>{choose(null);setStep(last?0:step+1);}}>{last?l('again'):t('grammar_practice_next')}</button>
      </div>}
    </div>
    <div className="flex flex-wrap gap-2">{[3,1,4,0,2].map(n=>{
      const key=stops[n][0];
      return <button key={key} disabled={!!choice} className="flex-1 rounded-xl p-2 min-h-11 border border-[var(--hair)] whitespace-nowrap"
        style={choice && key===id?{background:J.jade,color:J.onAccent}:{}}
        onClick={()=>answer(key)}>{places[key].cn}</button>;
    })}</div>
    <MapView key={String(!!choice)} selectedId={choice?id:prev?.[0]} onSelect={answer} line={line}/>
  </section>;
}
