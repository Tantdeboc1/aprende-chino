import { languages, tr } from './courseText.js';
export { grammar, workshops, introductions, introWorkshops, introExamples, activities, practice } from './grammar9-10.js';
// Shared sentence bank. Spaces mark word boundaries for ordering exercises.
const rows = [
  '天气 凉快 了。|Tiānqì liángkuai le.|Ha refrescado.|It has cooled down.|Il fait plus frais.|Es ist kühler geworden.|È rinfrescato.|Arrefeceu.',
  '我 最 喜欢 秋天。|Wǒ zuì xǐhuan qiūtiān.|El otoño es mi estación favorita.|I like autumn best.|Je préfère l’automne.|Am liebsten mag ich den Herbst.|Preferisco l’autunno.|Gosto mais do outono.',
  '你 呢？|Nǐ ne?|¿Y tú?|What about you?|Et toi ?|Und du?|E tu?|E tu?',
  '我 喜欢 冬天。|Wǒ xǐhuan dōngtiān.|Me gusta el invierno.|I like winter.|J’aime l’hiver.|Ich mag den Winter.|Mi piace l’inverno.|Gosto do inverno.',
  '我 想 去 滑雪。|Wǒ xiǎng qù huáxuě.|Quiero ir a esquiar.|I want to go skiing.|Je veux aller skier.|Ich möchte Ski fahren gehen.|Voglio andare a sciare.|Quero ir esquiar.',
  '我们 怎么 去 博物馆？|Wǒmen zěnme qù bówùguǎn?|¿Cómo vamos al museo?|How do we get to the museum?|Comment allons-nous au musée ?|Wie kommen wir zum Museum?|Come andiamo al museo?|Como vamos ao museu?',
  '我们 打车 吧。|Wǒmen dǎchē ba.|Vamos en taxi.|Let’s take a taxi.|Prenons un taxi.|Nehmen wir ein Taxi.|Prendiamo un taxi.|Vamos de táxi.',
  '路上 可能 堵车。|Lùshang kěnéng dǔchē.|Puede haber atasco por el camino.|There might be traffic on the way.|Il risque d’y avoir des bouchons en route.|Unterwegs könnte es Stau geben.|Potrebbe esserci traffico lungo la strada.|Pode haver trânsito pelo caminho.',
  '那 我们 坐 地铁 吧。|Nà wǒmen zuò dìtiě ba.|Entonces vayamos en metro.|Then let’s take the subway.|Alors prenons le métro.|Dann nehmen wir die U-Bahn.|Allora prendiamo la metro.|Então vamos de metro.',
  '我们 坐 一号线。|Wǒmen zuò yī hào xiàn.|Tomamos la línea uno.|We take line one.|Nous prenons la ligne un.|Wir nehmen die Linie eins.|Prendiamo la linea uno.|Vamos na linha um.',
  '好久不见！|Hǎo jiǔ bú jiàn!|¡Cuánto tiempo sin verte!|Long time no see!|Ça fait longtemps !|Lange nicht gesehen!|Da quanto tempo!|Há quanto tempo!',
  '祝 你 圣诞 快乐！|Zhù nǐ Shèngdàn kuàilè!|¡Te deseo una feliz Navidad!|I wish you a merry Christmas!|Je te souhaite un joyeux Noël !|Ich wünsche dir frohe Weihnachten!|Ti auguro buon Natale!|Desejo-te um feliz Natal!',
  '你 跟 谁 一起 过 圣诞节？|Nǐ gēn shéi yìqǐ guò Shèngdànjié?|¿Con quién vas a pasar la Navidad?|Who will you spend Christmas with?|Avec qui vas-tu passer Noël ?|Mit wem feierst du Weihnachten?|Con chi passerai il Natale?|Com quem vais passar o Natal?',
  '我 去 看 外婆。|Wǒ qù kàn wàipó.|Voy a visitar a mi abuela materna.|I’m going to visit my maternal grandmother.|Je vais voir ma grand-mère maternelle.|Ich besuche meine Oma mütterlicherseits.|Vado a trovare mia nonna materna.|Vou visitar a minha avó materna.',
  '这 是 给 她 的 礼物。|Zhè shì gěi tā de lǐwù.|Este regalo es para ella.|This gift is for her.|Ce cadeau est pour elle.|Dieses Geschenk ist für sie.|Questo regalo è per lei.|Este presente é para ela.',
  '刚才 你 给 我 打电话 了 吗？|Gāngcái nǐ gěi wǒ dǎ diànhuà le ma?|¿Me has llamado hace un momento?|Did you just call me?|Tu viens de m’appeler ?|Hast du mich gerade angerufen?|Mi hai appena chiamato?|Ligaste-me há pouco?',
  '对， 我 想 请 你 帮忙。|Duì, wǒ xiǎng qǐng nǐ bāngmáng.|Sí, quería pedirte ayuda.|Yes, I wanted to ask for your help.|Oui, je voulais te demander de l’aide.|Ja, ich wollte dich um Hilfe bitten.|Sì, volevo chiederti aiuto.|Sim, queria pedir-te ajuda.',
  '你 在 做 什么？|Nǐ zài zuò shénme?|¿Qué estás haciendo?|What are you doing?|Que fais-tu ?|Was machst du gerade?|Che cosa stai facendo?|O que estás a fazer?',
  '我 在 用 词典 复习 课文。|Wǒ zài yòng cídiǎn fùxí kèwén.|Estoy repasando el texto con el diccionario.|I’m reviewing the text with a dictionary.|Je révise le texte avec un dictionnaire.|Ich wiederhole den Text mit einem Wörterbuch.|Sto ripassando il testo con il dizionario.|Estou a rever o texto com um dicionário.',
  '我 给 你 发 电子邮件 吧。|Wǒ gěi nǐ fā diànzǐ yóujiàn ba.|Te envío un correo, ¿vale?|Shall I send you an email?|Je t’envoie un e-mail, d’accord ?|Soll ich dir eine E-Mail schicken?|Ti mando un’e-mail, va bene?|Envio-te um e-mail, está bem?',
];

export const phrases = rows.map((row, i) => {
  const [sentence, pinyin, ...values] = row.split('|');
  const lesson = i < 10 ? 9 : 10;
  return { id: lesson * 100 + i % 10 + 1, lesson, hanzi: sentence.replaceAll(' ', ''), pinyin, translations: tr(values.join('|')) };
});
const phrase = id => phrases.find(p => p.id === id);
const words = id => rows[phrases.indexOf(phrase(id))].split('|')[0].replace(/[？。！，]/g, '').split(' ');

export const gaps = {
  901: ['凉快', '坐', '会', '票'],
  902: ['最', '了', '坐', '换'],
  905: ['滑雪', '雪', '风', '热'],
  906: ['怎么', '什么', '谁', '几'],
  908: ['堵车', '汽车', '地铁', '路'],
  909: ['坐', '开车', '走路', '骑'],
  1002: ['祝', '过', '听', '响'],
  1003: ['谁', '哪里', '几', '很'],
  1004: ['外婆', '问好', '年轻', '响'],
  1006: ['给', '让', '在', '用'],
  1009: ['用', '在', '过', '是'],
  1010: ['发', '打', '看见', '响'],
};


// Each row of the illustration sheet follows one conversation.
// A = 马可, B = 晓敏.
export const conversations = [
  {
    first: 901, speakers: 'ABBAA', subtitulo: '我最喜欢秋天',
    tituloTr: tr('Entre hojas de otoño|Among autumn leaves|Parmi les feuilles d’automne|Im Herbstlaub|Tra le foglie d’autunno|Entre folhas de outono'),
    resumenTr: tr('马可 y 晓敏 comparan sus estaciones favoritas.|马可 and 晓敏 compare their favourite seasons.|马可 et 晓敏 comparent leurs saisons préférées.|马可 und 晓敏 vergleichen ihre Lieblingsjahreszeiten.|马可 e 晓敏 parlano delle stagioni preferite.|马可 e 晓敏 falam das estações favoritas.'),
    vocabularioObjetivo: ['凉快', '秋天', '冬天', '滑雪'],
    question: tr('¿Qué estación prefiere 晓敏?|Which season does 晓敏 prefer?|Quelle saison préfère 晓敏 ?|Welche Jahreszeit mag 晓敏 am liebsten?|Quale stagione preferisce 晓敏?|Qual é a estação preferida de 晓敏?'),
    options: ['秋天', '冬天', '春天', '夏天'],
  },
  {
    first: 906, speakers: 'ABABA', subtitulo: '怎么去博物馆',
    tituloTr: tr('Camino del museo|On the way to the museum|En route pour le musée|Auf dem Weg zum Museum|Verso il museo|A caminho do museu'),
    resumenTr: tr('Dos amigos buscan cómo evitar un atasco.|Two friends try to avoid traffic.|Deux amis cherchent à éviter les bouchons.|Zwei Freunde wollen einen Stau vermeiden.|Due amici cercano di evitare il traffico.|Dois amigos tentam evitar o trânsito.'),
    vocabularioObjetivo: ['博物馆', '打车', '堵车', '地铁'],
    question: tr('¿Qué transporte eligen al final?|Which transport do they finally choose?|Quel transport choisissent-ils finalement ?|Wofür entscheiden sie sich schließlich?|Quale mezzo scelgono alla fine?|Que transporte escolhem no fim?'),
    options: ['地铁', '出租车', '公共汽车', '飞机'],
  },
  {
    first: 1001, speakers: 'ABBAB', subtitulo: '圣诞礼物',
    tituloTr: tr('Un regalo para la abuela|A gift for Grandma|Un cadeau pour mamie|Ein Geschenk für Oma|Un regalo per la nonna|Um presente para a avó'),
    resumenTr: tr('Dos amigos se reencuentran en Navidad.|Two friends meet again at Christmas.|Deux amis se retrouvent à Noël.|Zwei Freunde treffen sich zu Weihnachten wieder.|Due amici si ritrovano a Natale.|Dois amigos reencontram-se no Natal.'),
    vocabularioObjetivo: ['好久不见', '圣诞节', '过', '外婆'],
    question: tr('¿A quién va a visitar 马可?|Who will 马可 visit?|À qui 马可 va-t-il rendre visite ?|Wen besucht 马可?|Chi va a trovare 马可?|Quem vai 马可 visitar?'),
    options: ['外婆', '老师', '哥哥', '爸爸'],
  },
  {
    first: 1006, speakers: 'ABBAB', subtitulo: '刚才谁打电话了',
    tituloTr: tr('Una llamada entre apuntes|A call while studying|Un appel pendant les révisions|Ein Anruf beim Lernen|Una chiamata mentre si studia|Uma chamada durante o estudo'),
    resumenTr: tr('晓敏 llama mientras 马可 estudia.|晓敏 calls while 马可 studies.|晓敏 appelle pendant que 马可 étudie.|晓敏 ruft an, während 马可 lernt.|晓敏 chiama mentre 马可 studia.|晓敏 liga enquanto 马可 estuda.'),
    vocabularioObjetivo: ['刚才', '打电话', '词典', '复习', '电子邮件'],
    question: tr('¿Qué usa 马可 para repasar?|What does 马可 use to review?|Qu’utilise 马可 pour réviser ?|Was benutzt 马可 zum Wiederholen?|Che cosa usa 马可 per ripassare?|O que usa 马可 para rever a matéria?'),
    options: ['词典', '手机', '录音', '日记'],
  },
].map((story, i) => ({
  ...story, tema: phrase(story.first).lesson, historia: i % 2 + 1,
  lines: Array.from(story.speakers, (speaker, j) => [speaker, phrase(story.first + j)]),
}));

export const dialogues = conversations.map(({ tema, lines }) => ({
  lesson: tema,
  lines: lines.map(([speaker, p]) => ({ speaker, text: p.hanzi, pinyin: p.pinyin })),
  translations: Object.fromEntries(languages.map(lang => [lang, lines.map(([, p]) => p.translations[lang])])),
}));

export { readings } from './readings9-10.js';

const tips = {
  901: 'Al final, 了 señala un cambio. Ahora hace más fresco que antes.|Final 了 marks a change. It is cooler now than before.|了 en fin de phrase indique un changement. Il fait plus frais qu’avant.|了 am Satzende zeigt eine Veränderung. Jetzt ist es kühler als zuvor.|了 alla fine indica un cambiamento. Ora fa più fresco di prima.|No fim, 了 indica uma mudança. Agora está mais fresco do que antes.',
  902: 'Pon 最 antes de 喜欢 para destacar lo que más te gusta.|Put 最 before 喜欢 to name your favourite.|Place 最 avant 喜欢 pour indiquer ta préférence.|Stelle 最 vor 喜欢, um deinen Favoriten zu nennen.|Metti 最 prima di 喜欢 per indicare cosa preferisci.|Coloca 最 antes de 喜欢 para indicar o que mais aprecias.',
  909: '坐 precede al transporte que tomas como pasajero. 吧 suaviza la propuesta.|坐 comes before the transport you take as a passenger. 吧 softens the suggestion.|坐 précède le transport pris comme passager. 吧 adoucit la proposition.|坐 steht vor dem Verkehrsmittel, mit dem du mitfährst. 吧 macht den Vorschlag freundlicher.|坐 precede il mezzo che prendi come passeggero. 吧 attenua la proposta.|坐 vem antes do transporte que usas como passageiro. 吧 suaviza a sugestão.',
  1002: 'Tras 祝 nombra a la persona y luego la fiesta. Cierra con 快乐.|After 祝 name the person, then the holiday. Finish with 快乐.|Après 祝, indique la personne puis la fête. Termine par 快乐.|Nach 祝 nennst du die Person und dann das Fest. Schließe mit 快乐 ab.|Dopo 祝 indica la persona e poi la festa. Termina con 快乐.|Depois de 祝 indica a pessoa e depois a festa. Termina com 快乐.',
  1006: '给我打电话 significa llamarme. 让我打电话 significa pedirme que llame yo.|给我打电话 means call me. 让我打电话 means ask me to make the call.|给我打电话 signifie m’appeler. 让我打电话 signifie me demander de téléphoner.|给我打电话 heißt mich anrufen. 让我打电话 heißt mich bitten, selbst anzurufen.|给我打电话 significa chiamarmi. 让我打电话 significa chiedermi di telefonare.|给我打电话 significa ligar-me. 让我打电话 significa pedir-me para telefonar.',
  1009: 'Indica el instrumento con 用 antes de la acción principal.|Name the tool with 用 before the main action.|Indique l’outil avec 用 avant l’action principale.|Nenne mit 用 das Hilfsmittel vor der Haupthandlung.|Indica lo strumento con 用 prima dell’azione principale.|Indica o instrumento com 用 antes da ação principal.',

  904: '喜欢 va antes de lo que te gusta.|喜欢 precedes what you like.|喜欢 précède ce que tu aimes.|喜欢 steht vor dem, was dir gefällt.|喜欢 precede ciò che ti piace.|喜欢 vem antes daquilo de que gostas.',
  905: '想去 precede a la actividad que quieres hacer.|想去 comes before the activity you want to do.|想去 précède l’activité souhaitée.|想去 steht vor der gewünschten Aktivität.|想去 precede l’attività desiderata.|想去 precede a atividade desejada.',
  906: '怎么 va antes de 去 para preguntar cómo llegar.|怎么 goes before 去 to ask how to get there.|怎么 précède 去 pour demander comment y aller.|怎么 vor 去 fragt nach dem Weg dorthin.|怎么 precede 去 per chiedere come arrivare.|怎么 antes de 去 pergunta como chegar.',
  908: '可能 indica que el atasco es posible.|可能 means the traffic jam is a possibility.|可能 indique que les bouchons sont possibles.|可能 weist auf einen möglichen Stau hin.|可能 indica un possibile ingorgo.|可能 indica um possível engarrafamento.',
  1003: '跟谁 significa «con quién». 一起 indica que se celebra en compañía.|跟谁 means “with whom”. 一起 means together.|跟谁 signifie « avec qui ». 一起 signifie ensemble.|跟谁 heißt „mit wem“, 一起 heißt zusammen.|跟谁 significa «con chi» e 一起 significa insieme.|跟谁 significa «com quem» e 一起 significa juntos.',
  1004: '去看 seguido de una persona significa ir a visitarla.|去看 followed by a person means to go and visit them.|去看 suivi d’une personne signifie aller la voir.|去看 vor einer Person bedeutet, sie zu besuchen.|去看 seguito da una persona significa andare a trovarla.|去看 seguido de uma pessoa significa ir visitá-la.',
  1005: '给她的 describe para quién es el regalo y precede a 礼物.|给她的 describes who the gift is for and precedes 礼物.|给她的 indique la destinataire et précède 礼物.|给她的 bezeichnet die Empfängerin und steht vor 礼物.|给她的 indica la destinataria e precede 礼物.|给她的 indica a destinatária e precede 礼物.',
  1010: '给你 indica el destinatario. 发 significa enviar.|给你 marks the recipient. 发 means to send.|给你 indique le destinataire. 发 signifie envoyer.|给你 nennt den Empfänger. 发 heißt senden.|给你 indica il destinatario. 发 significa inviare.|给你 indica o destinatário. 发 significa enviar.',
};


export const sentences = phrases.filter(p => gaps[p.id]).map(p => ({
  lesson: p.lesson, sentence: p.hanzi.replace(gaps[p.id][0], '___'),
  answer: gaps[p.id][0], options: gaps[p.id], translations: p.translations, hint: p.pinyin, hints: tr(tips[p.id]),
}));


const byLesson = build => Object.fromEntries([9, 10].map(n => [n, build(n)]));
export const introStories = byLesson(n => ({
  storyId: 't' + n + '-h1', sceneId: 's2',
  question: n === 9 ? conversations[0].question : tr('¿Qué fiesta se celebra?|Which holiday is it?|Quelle fête célèbre-t-on ?|Welches Fest wird gefeiert?|Quale festa si celebra?|Que festa se celebra?'),
  connection: tr(tips[n === 9 ? 902 : 1002]),
}));
export const ordering = [901,902,904,905,906,909,1002,1003,1004,1005,1009,1010].map((id, i) => {
  const p = phrase(id);
  return { id: 'l' + p.lesson + '_' + (i%6+1), lesson: p.lesson, sentence: words(id).join(''), words: words(id), translations: p.translations, hints: tr(tips[id]) };
});


export const intruders = [
  [9, '春天 夏天 秋天 地铁', 'Estaciones|Seasons|Saisons|Jahreszeiten|Stagioni|Estações'],
  [9, '飞机 火车 船 刮风', 'Transportes|Transport|Transports|Verkehrsmittel|Trasporti|Transportes'],
  [9, '下雪 下雨 刮风 开车', 'Fenómenos meteorológicos|Weather events|Phénomènes météo|Wettererscheinungen|Fenomeni atmosferici|Fenómenos meteorológicos'],
  [9, '游泳 滑雪 滑冰 火车站', 'Deportes|Sports|Sports|Sportarten|Sport|Desportos'],
  [10, '春节 圣诞节 中秋节 词典', 'Fiestas|Holidays|Fêtes|Feste|Festività|Festas'],
  [10, '儿子 外婆 爱人 教授', 'Parentesco|Family relationships|Liens familiaux|Familienbeziehungen|Parentela|Parentesco'],
  [10, '学院 商店 王府井 短信', 'Lugares|Places|Lieux|Orte|Luoghi|Lugares'],
  [10, '复习 旅行 上网 电脑', 'Acciones|Actions|Actions|Handlungen|Azioni|Ações'],
].map(([lesson, row, label], i) => {
  const items = row.split(' ');
  const intruder = items.pop();
  items.splice(i%4, 0, intruder);
  return { lesson, items, intruder, category: tr(label), hint: tr(label) };
});

export const culture = byLesson(n => (n === 9 ? [
  ['秋', 'El otoño en Pekín|Autumn in Beijing|L’automne à Pékin|Herbst in Peking|L’autunno a Pechino|O outono em Pequim',
    'En otoño, los ginkgos de Pekín se tiñen de amarillo. Al pasear bajo los árboles puedes decir 天气凉快了.|In autumn, Beijing’s ginkgo trees turn yellow. Walking under them you can say 天气凉快了.|En automne, les ginkgos de Pékin jaunissent. En te promenant, tu peux dire 天气凉快了.|Im Herbst färben sich Pekings Ginkgos gelb. Beim Spaziergang kannst du 天气凉快了 sagen.|In autunno i ginkgo di Pechino diventano gialli. Passeggiando puoi dire 天气凉快了.|No outono, os ginkgos de Pequim ficam amarelos. Ao passear podes dizer 天气凉快了.'],
  ['线', 'En el metro|On the subway|Dans le métro|In der U-Bahn|In metropolitana|No metro',
    '一号线 es la línea 1. Para preguntar dónde hacer transbordo, di 在哪儿换车？|一号线 is line 1. Ask 在哪儿换车？ to find out where to change.|一号线 désigne la ligne 1. Demande 在哪儿换车？ pour savoir où changer.|一号线 ist die Linie 1. Mit 在哪儿换车？ fragst du, wo du umsteigen musst.|一号线 è la linea 1. Per sapere dove cambiare chiedi 在哪儿换车？|一号线 é a linha 1. Para saber onde mudar pergunta 在哪儿换车？'],
  ['师', 'En el taxi|In a taxi|En taxi|Im Taxi|In taxi|No táxi',
    '师傅 es una forma cortés de dirigirse al conductor. 师傅，请到火车站。 pide ir a la estación de tren.|师傅 is a polite way to address the driver. 师傅，请到火车站。 asks for the train station.|师傅 permet de saluer poliment le chauffeur. 师傅，请到火车站。 indique la gare comme destination.|Mit 师傅 sprichst du den Fahrer höflich an. 师傅，请到火车站。 nennt den Bahnhof als Ziel.|师傅 è un modo cortese per rivolgersi al tassista. 师傅，请到火车站。 indica la stazione come meta.|师傅 é uma forma cortês de falar ao motorista. 师傅，请到火车站。 indica a estação de comboios como destino.'],
  ['门', '¿Qué salida?|Which exit?|Quelle sortie ?|Welcher Ausgang?|Quale uscita?|Que saída?',
    'Busca 出口 para salir del metro y 入口 para entrar. Si te dicen 从东口出, ve por la salida este.|Look for 出口 to leave the subway and 入口 to enter. 从东口出 means take the east exit.|Cherche 出口 pour sortir du métro et 入口 pour entrer. 从东口出 indique la sortie est.|出口 ist der Ausgang, 入口 der Eingang. 从东口出 führt dich zum Ostausgang.|Cerca 出口 per uscire dalla metro e 入口 per entrare. 从东口出 indica l’uscita est.|Procura 出口 para sair do metro e 入口 para entrar. 从东口出 indica a saída leste.'],
  ['票', 'En taquilla|At the ticket office|Au guichet|Am Schalter|In biglietteria|Na bilheteira',
    'En un museo, 门票 es la entrada. Para pedir dos di 我要两张门票。 Fíjate en 两张 al contar billetes.|At a museum, 门票 is admission. Ask for two with 我要两张门票。 Notice 两张 for two tickets.|Au musée, 门票 est le billet d’entrée. Demande deux billets avec 我要两张门票。 Remarque 两张.|Im Museum ist 门票 die Eintrittskarte. Mit 我要两张门票。 bestellst du zwei. Achte auf 两张.|Al museo 门票 è il biglietto d’ingresso. Per due di’ 我要两张门票。 Nota 两张.|No museu 门票 é o bilhete de entrada. Pede dois com 我要两张门票。 Repara em 两张.'],
  ['路', 'Preguntar por la parada|Finding the stop|Trouver l’arrêt|Die Haltestelle finden|Trovare la fermata|Encontrar a paragem',
    'En un autobús, 下一站 anuncia la próxima parada. 到站了 indica que ya habéis llegado a una parada.|On a bus, 下一站 announces the next stop. 到站了 means you have reached a stop.|Dans le bus, 下一站 annonce le prochain arrêt. 到站了 signale l’arrivée à un arrêt.|Im Bus kündigt 下一站 den nächsten Halt an. 到站了 meldet die Ankunft.|In autobus 下一站 annuncia la prossima fermata. 到站了 indica l’arrivo alla fermata.|No autocarro 下一站 anuncia a próxima paragem. 到站了 indica a chegada à paragem.'],
  ['风', 'Una charla sobre el tiempo|Weather talk|Parler du temps|Über das Wetter reden|Parlare del tempo|Falar do tempo',
    '今天风真大！ comenta que hoy hace mucho viento. Para seguir la conversación puedes responder 是啊，多穿点儿。 y recomendar abrigarse.|今天风真大！ comments on the strong wind. Reply 是啊，多穿点儿。 to suggest dressing warmly.|今天风真大！ souligne le vent fort. Réponds 是啊，多穿点儿。 pour conseiller de se couvrir.|今天风真大！ beschreibt starken Wind. Mit 是啊，多穿点儿。 rätst du zu warmer Kleidung.|今天风真大！ indica che tira molto vento. Rispondi 是啊，多穿点儿。 per consigliare di coprirsi.|今天风真大！ comenta o vento forte. Responde 是啊，多穿点儿。 para sugerir um agasalho.'],
  ['骑', 'Bicicletas compartidas|Shared bikes|Vélos partagés|Leihräder|Bici condivise|Bicicletas partilhadas',
    '共享单车 designa una bicicleta compartida. En 骑车去公园, 骑 indica que vas montado en bici. Usa 坐 si vas en autobús.|共享单车 means a shared bike. 骑 in 骑车去公园 means you ride. Use 坐 on the bus.|共享单车 désigne un vélo partagé. Dans 骑车去公园, 骑 indique le vélo. Pour le bus, emploie 坐.|共享单车 ist ein Leihrad. In 骑车去公园 steht 骑 für Radfahren. Im Bus verwendest du 坐.|共享单车 è una bici condivisa. In 骑车去公园, 骑 indica la bici. In autobus usa 坐.|共享单车 é uma bicicleta partilhada. Em 骑车去公园, 骑 indica a bicicleta. No autocarro usa 坐.'],
  ['乡', 'Hablar de tu tierra|Talking about home|Parler de sa région|Über die Heimat sprechen|Parlare della propria terra|Falar da terra natal',
    '你家乡冬天下雪吗？ pregunta si nieva en invierno en tu tierra. 家乡 puede ser distinto de donde vives ahora.|你家乡冬天下雪吗？ asks if it snows back home in winter. 家乡 may differ from where you live now.|你家乡冬天下雪吗？ demande s’il neige en hiver dans ta région d’origine. 家乡 peut différer de ton domicile actuel.|你家乡冬天下雪吗？ fragt nach Schnee im Winter in deiner Heimat. 家乡 kann vom Wohnort abweichen.|你家乡冬天下雪吗？ chiede se nevica d’inverno nella tua terra. 家乡 può differire dalla residenza attuale.|你家乡冬天下雪吗？ pergunta se neva no inverno na tua terra. 家乡 pode diferir de onde moras.'],
] : [
  ['节', 'Saludos festivos|Holiday greetings|Vœux de fête|Festtagsgrüße|Auguri|Felicitações',
    'Para el Año Nuevo chino puedes decir 春节快乐. Entre amigos basta la fiesta seguida de 快乐.|For Chinese New Year you can say 春节快乐. Among friends the holiday followed by 快乐 is enough.|Pour le Nouvel An chinois, dis 春节快乐. Entre amis, le nom de la fête suivi de 快乐 suffit.|Zum chinesischen Neujahr kannst du 春节快乐 sagen. Unter Freunden reicht der Festname mit 快乐.|Per il capodanno cinese puoi dire 春节快乐. Tra amici basta il nome della festa seguito da 快乐.|No Ano Novo chinês podes dizer 春节快乐. Entre amigos basta o nome da festa seguido de 快乐.'],
  ['家', 'Dos abuelas|Two grandmothers|Deux grands-mères|Zwei Großmütter|Due nonne|Duas avós',
    '外婆 es la madre de tu madre. Para la madre de tu padre se usa 奶奶. También puedes oír 姥姥 para la abuela materna.|外婆 is your mother’s mother. 奶奶 is your father’s mother. You may also hear 姥姥 for your maternal grandmother.|外婆 est la mère de ta mère. 奶奶 est la mère de ton père. 姥姥 désigne aussi la grand-mère maternelle.|外婆 ist die Mutter deiner Mutter, 奶奶 die deines Vaters. Auch 姥姥 bezeichnet die Großmutter mütterlicherseits.|外婆 è la madre di tua madre, 奶奶 quella di tuo padre. Anche 姥姥 indica la nonna materna.|外婆 é a mãe da tua mãe e 奶奶 a do teu pai. Também se usa 姥姥 para a avó materna.'],
  ['喂', 'Al descolgar|Picking up|Au téléphone|Am Telefon|Al telefono|Ao atender',
    '喂，您好！ abre una llamada con cortesía. Si buscas a la profesora Wang, sigue con 请问，王老师在吗？|喂，您好！ opens a call politely. To ask for teacher Wang, add 请问，王老师在吗？|喂，您好！ ouvre poliment un appel. Pour demander la professeure Wang, ajoute 请问，王老师在吗？|Mit 喂，您好！ beginnst du höflich. Frage mit 请问，王老师在吗？ nach Lehrerin Wang.|喂，您好！ apre una telefonata con cortesia. Per chiedere della professoressa Wang aggiungi 请问，王老师在吗？|喂，您好！ inicia uma chamada com cortesia. Para falar com a professora Wang diz 请问，王老师在吗？'],
  ['好', 'Dar recuerdos|Sending regards|Passer le bonjour|Grüße ausrichten|Portare i saluti|Mandar cumprimentos',
    '请代我向外婆问好。 pide que saludes a la abuela materna de mi parte. 代我 significa «en mi nombre».|请代我向外婆问好。 asks you to give Grandma my regards. 代我 means on my behalf.|请代我向外婆问好。 demande de saluer mamie de ma part. 代我 signifie en mon nom.|请代我向外婆问好。 bittet dich, Oma von mir zu grüßen. 代我 heißt in meinem Namen.|请代我向外婆问好。 chiede di salutare la nonna da parte mia. 代我 significa a mio nome.|请代我向外婆问好。 pede que cumprimentes a avó por mim. 代我 significa em meu nome.'],
  ['年', 'Dos calendarios|Two calendars|Deux calendriers|Zwei Kalender|Due calendari|Dois calendários',
    '元旦 es el 1 de enero. 春节 marca el comienzo del año tradicional chino. Si lees 新年, mira la fecha para saber a qué celebración se refiere.|元旦 is January 1. 春节 begins the traditional Chinese year. Check the date when you see 新年.|元旦 est le 1er janvier. 春节 ouvre l’année chinoise traditionnelle. Pour 新年, regarde la date.|元旦 ist der 1. Januar. 春节 beginnt das traditionelle chinesische Jahr. Achte bei 新年 auf das Datum.|元旦 è il primo gennaio. 春节 apre l’anno tradizionale cinese. Per 新年 controlla la data.|元旦 é 1 de janeiro. 春节 inicia o ano tradicional chinês. Para 新年 verifica a data.'],
  ['月', 'La luna de otoño|Autumn moon|La lune d’automne|Herbstmond|La luna d’autunno|A lua de outono',
    'En 中秋节 se comparten 月饼, pasteles de luna. 赏月 significa contemplar la luna y es otra actividad de esta fiesta.|At 中秋节 people share 月饼, mooncakes. 赏月 means admiring the moon, another festival activity.|À la fête 中秋节, on partage des 月饼, gâteaux de lune. 赏月 signifie admirer la lune.|Zum 中秋节 teilt man 月饼, Mondkuchen. 赏月 bedeutet den Mond zu bewundern.|Per 中秋节 si condividono 月饼, dolci della luna. 赏月 significa ammirare la luna.|No 中秋节 partilham-se 月饼, bolos da lua. 赏月 significa admirar a lua.'],
  ['信', 'Firmar un correo|Signing an email|Signer un courriel|Eine E-Mail unterschreiben|Firmare un’e-mail|Assinar um e-mail',
    'Un correo a un profesor puede empezar con 王老师，您好！ y terminar con 您的学生 seguido del nombre de quien escribe.|An email to a teacher can open with 王老师，您好！ and end with 您的学生 followed by your name.|Un courriel peut commencer par 王老师，您好！ et finir par 您的学生 suivi de ton nom.|Eine Mail an eine Lehrkraft kann mit 王老师，您好！ beginnen und mit 您的学生 und deinem Namen enden.|Un’e-mail può iniziare con 王老师，您好！ e finire con 您的学生 seguito dal tuo nome.|Um e-mail pode começar com 王老师，您好！ e terminar com 您的学生 seguido do teu nome.'],
  ['锅', 'Una cena compartida|A shared dinner|Un dîner partagé|Gemeinsam essen|Una cena insieme|Um jantar partilhado',
    'Al comer 火锅 se cocinan ingredientes en caldo caliente en la mesa. Para preguntar si alguien come picante, di 你吃辣吗？|At a 火锅 meal, diners cook ingredients in hot broth at the table. Ask 你吃辣吗？ about spicy food.|Pour un 火锅, on cuit les ingrédients dans un bouillon chaud à table. Demande 你吃辣吗？ pour le piment.|Beim 火锅 gart man Zutaten am Tisch in heißer Brühe. Mit 你吃辣吗？ fragst du nach scharfem Essen.|Con il 火锅 si cuociono gli ingredienti nel brodo caldo a tavola. Chiedi 你吃辣吗？ per il piccante.|No 火锅 cozinham-se ingredientes em caldo quente à mesa. Pergunta 你吃辣吗？ sobre comida picante.'],
  ['请', '¿Quién invita?|Who’s treating?|Qui invite ?|Wer lädt ein?|Chi offre?|Quem convida?',
    '我请你吃饭。 puede ser una invitación a comer. Si quieres dejar claro que pagas tú, di 今天我请客。|我请你吃饭。 can invite someone to a meal. Say 今天我请客。 to make clear you’re paying.|我请你吃饭。 invite à manger. Pour préciser que tu paies, dis 今天我请客。|我请你吃饭。 lädt zum Essen ein. Mit 今天我请客。 machst du deutlich, dass du zahlst.|我请你吃饭。 invita a mangiare. Per chiarire che paghi tu di’ 今天我请客。|我请你吃饭。 convida para uma refeição. Para indicar que pagas tu diz 今天我请客。'],
]).map(([emoji, title, content], i) => ({ id: 'l' + n + '_c' + (i+1), emoji, title: tr(title), content: tr(content) })));

