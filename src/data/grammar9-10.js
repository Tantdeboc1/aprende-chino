import { example, tr } from './courseText.js';

// First model is segmented for the workshop. The next two provide contrasts.
function unit(pattern, pinyin, meaning, rule, ...lines) {
  return { pattern, pinyin, translation: tr(meaning), explanation: tr(rule),
    tokens: lines[0].split('|')[0].slice(0, -1).split(' '), examples: lines.map(example) };
}

const lessons = {
  9: [
    unit('… 了 / … 了吗？', 'le / le ma',
      'Ahora… ¿ya…?|Now… Has it… yet?|Maintenant… Est-ce déjà… ?|Jetzt… Schon…?|Ora… È già…?|Agora… Já…?',
      '了 al final señala una situación nueva. Añade 吗 para preguntar. Si el cambio no se ha producido, usa 没有 sin 了. Con 是 se niega con 不是.|Final 了 signals a new situation. Add 吗 to ask. If nothing has changed, use 没有 without 了. Negate 是 with 不是.|了 final indique une situation nouvelle. Ajoute 吗 pour interroger. Sans changement, emploie 没有 sans 了. Pour 是, dis 不是.|了 am Ende zeigt eine neue Lage an. Frage mit 吗. Bleibt die Änderung aus, verwende 没有 ohne 了. Verneine 是 mit 不是.|了 finale indica una novità. Aggiungi 吗 per chiedere. Se nulla è cambiato usa 没有 senza 了. Nega 是 con 不是.|了 final indica uma mudança. Junta 吗 para perguntar. Sem mudança usa 没有 sem 了. Nega 是 com 不是.',
      '天气 凉快 了。|Tiānqì liángkuai le.|Ha refrescado.|It has cooled down.|Il fait plus frais.|Es ist kühler geworden.|È rinfrescato.|Arrefeceu.',
      '天气凉快了吗？|Tiānqì liángkuai le ma?|¿Ya ha refrescado?|Has it cooled down yet?|Fait-il plus frais maintenant ?|Ist es schon kühler geworden?|È già rinfrescato?|Já arrefeceu?',
      '天气还没有凉快。|Tiānqì hái méiyǒu liángkuai.|Todavía no ha refrescado.|It hasn’t cooled down yet.|Il ne fait pas encore plus frais.|Es ist noch nicht kühler geworden.|Non è ancora rinfrescato.|Ainda não arrefeceu.'),
    unit('坐…去… / 开车回…', 'zuò … qù … / kāichē huí …',
      'Ir en… / volver en coche|Go by… / drive back|Aller en… / rentrer en voiture|Mit … fahren / mit dem Auto zurückfahren|Andare in… / tornare in auto|Ir de… / voltar de carro',
      'El primer verbo indica el medio y el segundo el desplazamiento. Coloca el destino detrás de 去 o 回.|The first verb gives the means, the second the movement. Put the destination after 去 or 回.|Le premier verbe indique le moyen, le second le déplacement. La destination suit 去 ou 回.|Das erste Verb nennt das Mittel, das zweite die Bewegung. Das Ziel folgt auf 去 oder 回.|Il primo verbo indica il mezzo, il secondo lo spostamento. La meta segue 去 o 回.|O primeiro verbo indica o meio e o segundo o movimento. O destino segue 去 ou 回.',
      '我 坐 地铁 去 学校。|Wǒ zuò dìtiě qù xuéxiào.|Voy a la escuela en metro.|I take the subway to school.|Je vais à l’école en métro.|Ich fahre mit der U-Bahn zur Schule.|Vado a scuola in metro.|Vou de metro para a escola.',
      '我开车回家。|Wǒ kāichē huí jiā.|Vuelvo a casa conduciendo.|I drive home.|Je rentre en voiture.|Ich fahre mit dem Auto nach Hause.|Torno a casa in auto.|Volto de carro para casa.',
      '我们打车去博物馆。|Wǒmen dǎchē qù bówùguǎn.|Vamos al museo en taxi.|We take a taxi to the museum.|Nous allons au musée en taxi.|Wir fahren mit dem Taxi zum Museum.|Andiamo al museo in taxi.|Vamos de táxi ao museu.'),
    unit('会 / 能', 'huì / néng',
      'Saber hacer / poder|Know how / be able to|Savoir faire / pouvoir|Beherrschen / können|Saper fare / potere|Saber fazer / poder',
      '会 indica una habilidad aprendida. 能 depende aquí de las circunstancias. Puedes saber nadar y hoy no poder hacerlo.|会 marks a learned skill. 能 here depends on circumstances. You may know how to swim but be unable to today.|会 indique un savoir-faire. 能 dépend ici des circonstances. Tu peux savoir nager sans pouvoir le faire aujourd’hui.|会 bezeichnet Erlerntes. 能 hängt hier von den Umständen ab. Du kannst schwimmen und heute trotzdem verhindert sein.|会 indica una capacità acquisita. 能 qui dipende dalle circostanze. Puoi saper nuotare ma non poterlo fare oggi.|会 indica uma habilidade adquirida. 能 depende aqui das circunstâncias. Podes saber nadar sem poder fazê-lo hoje.',
      '你 会不会 游泳？|Nǐ huì bu huì yóuyǒng?|¿Sabes nadar?|Can you swim?|Sais-tu nager ?|Kannst du schwimmen?|Sai nuotare?|Sabes nadar?',
      '我会游泳。|Wǒ huì yóuyǒng.|Sé nadar.|I know how to swim.|Je sais nager.|Ich kann schwimmen.|So nuotare.|Sei nadar.',
      '今天我不能游泳。|Jīntiān wǒ bù néng yóuyǒng.|Hoy no puedo nadar.|I can’t swim today.|Je ne peux pas nager aujourd’hui.|Heute kann ich nicht schwimmen.|Oggi non posso nuotare.|Hoje não posso nadar.'),
    unit('可能 / 不可能', 'kěnéng / bù kěnéng',
      'Es posible / es imposible|Possible / impossible|Possible / impossible|Möglich / unmöglich|Possibile / impossibile|Possível / impossível',
      'Pon 可能 antes del verbo para hacer una estimación. 可能不 deja abierta la duda y 不可能 descarta la posibilidad.|Put 可能 before the verb for an estimate. 可能不 means possibly not and 不可能 rules it out.|Place 可能 avant le verbe. 可能不 laisse un doute et 不可能 exclut la possibilité.|Setze 可能 vor das Verb. 可能不 heißt vielleicht nicht, 不可能 schließt es aus.|Metti 可能 prima del verbo. 可能不 lascia un dubbio e 不可能 esclude la possibilità.|Usa 可能 antes do verbo. 可能不 deixa uma dúvida e 不可能 exclui a possibilidade.',
      '明天 可能 下雨。|Míngtiān kěnéng xià yǔ.|Puede que mañana llueva.|It may rain tomorrow.|Il pleuvra peut-être demain.|Morgen regnet es vielleicht.|Domani potrebbe piovere.|Amanhã pode chover.',
      '他可能不来。|Tā kěnéng bù lái.|Puede que él no venga.|He might not come.|Il ne viendra peut-être pas.|Er kommt vielleicht nicht.|Forse lui non viene.|Talvez ele não venha.',
      '他不可能来。|Tā bù kěnéng lái.|Es imposible que él venga.|He can’t possibly come.|Il est impossible qu’il vienne.|Er kann unmöglich kommen.|È impossibile che lui venga.|É impossível que ele venha.'),
    unit('…，怎么样？', '… zěnmeyàng?',
      '¿Qué te parece…?|How about…?|Que dirais-tu de… ?|Wie wäre es mit…?|Che ne dici di…?|Que tal…?',
      'Propón un plan y pide opinión con 怎么样. Acepta con 好啊 o rechaza con una disculpa y un motivo.|Suggest a plan and ask with 怎么样. Accept with 好啊 or decline with an apology and a reason.|Propose un plan puis ajoute 怎么样. Accepte avec 好啊 ou refuse avec une excuse et une raison.|Schlage etwas vor und frage mit 怎么样. Sage mit 好啊 zu oder mit einer Entschuldigung und Begründung ab.|Proponi un piano e chiedi con 怎么样. Accetta con 好啊 o rifiuta con una scusa e un motivo.|Propõe um plano e pergunta com 怎么样. Aceita com 好啊 ou recusa com um pedido de desculpa e uma razão.',
      '我们 去 滑雪， 怎么样？|Wǒmen qù huáxuě, zěnmeyàng?|¿Qué te parece si vamos a esquiar?|How about going skiing?|Si on allait skier ?|Wie wäre es mit Skifahren?|Che ne dici di andare a sciare?|Que tal irmos esquiar?',
      '好啊，我们明天去吧。|Hǎo a, wǒmen míngtiān qù ba.|¡Vale, vayamos mañana!|Sure, let’s go tomorrow!|D’accord, allons-y demain !|Gern, gehen wir morgen!|Va bene, andiamo domani!|Está bem, vamos amanhã!',
      '对不起，我今天没有时间。|Duìbuqǐ, wǒ jīntiān méiyǒu shíjiān.|Lo siento, hoy no tengo tiempo.|Sorry, I have no time today.|Désolé, je n’ai pas le temps aujourd’hui.|Tut mir leid, heute habe ich keine Zeit.|Mi dispiace, oggi non ho tempo.|Desculpa, hoje não tenho tempo.'),
  ],
  10: [
    unit('动词 + 宾语 + 了', 'dòngcí + bīnyǔ + le',
      'Ya ha sucedido|It has happened|C’est arrivé|Es ist geschehen|È successo|Já aconteceu',
      'Con una acción, 了 final confirma que sucedió. Compara la pregunta por el destino con la pregunta por una visita ya realizada. Una fecha pasada por sí sola no exige 了.|With an action, final 了 confirms it happened. Compare asking about a destination and a completed visit. A past date alone does not require 了.|Avec une action, 了 final confirme sa réalisation. Compare la destination prévue et la visite effectuée. Une date passée seule ne demande pas 了.|Bei einer Handlung bestätigt 了 am Ende, dass sie stattfand. Vergleiche Ziel und erfolgten Besuch. Ein vergangenes Datum allein verlangt kein 了.|Con un’azione, 了 finale conferma che è avvenuta. Confronta la meta prevista e la visita fatta. Una data passata da sola non richiede 了.|Com uma ação, 了 final confirma que aconteceu. Compara o destino previsto e a visita feita. Uma data passada por si só não exige 了.',
      '你 去 哪儿 了？|Nǐ qù nǎr le?|¿Adónde has ido?|Where did you go?|Où es-tu allé ?|Wohin bist du gegangen?|Dove sei andato?|Onde foste?',
      '你去哪儿？|Nǐ qù nǎr?|¿Adónde vas?|Where are you going?|Où vas-tu ?|Wohin gehst du?|Dove vai?|Onde vais?',
      '我去商店了。|Wǒ qù shāngdiàn le.|He ido a la tienda.|I went to the shop.|Je suis allé au magasin.|Ich war im Laden.|Sono andato al negozio.|Fui à loja.'),
    unit('… 了没有？ / 没有…', 'le méiyǒu / méiyǒu',
      '¿Ya…? / No he…|Have you…? / I haven’t…|As-tu déjà… ? / Je n’ai pas…|Schon…? / Ich habe nicht…|Hai già…? / Non ho…|Já…? / Não…',
      'Pregunta con 了吗, 了没有 o verbo + 没 + verbo. Para negar que se realizó la acción, antepón 没 o 没有 al verbo y quita el 了 final.|Ask with 了吗, 了没有 or verb + 没 + verb. To deny the action took place, put 没 or 没有 before the verb and drop final 了.|Interroge avec 了吗, 了没有 ou verbe + 没 + verbe. Pour nier l’action, place 没 ou 没有 avant le verbe et retire 了 final.|Frage mit 了吗, 了没有 oder Verb + 没 + Verb. Verneine die Handlung mit 没 oder 没有 vor dem Verb und lass 了 am Ende weg.|Chiedi con 了吗, 了没有 o verbo + 没 + verbo. Per negare l’azione usa 没 o 没有 prima del verbo e togli 了 finale.|Pergunta com 了吗, 了没有 ou verbo + 没 + verbo. Para negar a ação usa 没 ou 没有 antes do verbo e retira o 了 final.',
      '你 买 礼物 了 没有？|Nǐ mǎi lǐwù le méiyǒu?|¿Has comprado el regalo?|Did you buy the gift?|As-tu acheté le cadeau ?|Hast du das Geschenk gekauft?|Hai comprato il regalo?|Compraste o presente?',
      '我没有买礼物。|Wǒ méiyǒu mǎi lǐwù.|No he comprado el regalo.|I didn’t buy the gift.|Je n’ai pas acheté le cadeau.|Ich habe das Geschenk nicht gekauft.|Non ho comprato il regalo.|Não comprei o presente.',
      '你买没买车票？|Nǐ mǎi mei mǎi chēpiào?|¿Compraste el billete?|Did you buy the ticket?|As-tu acheté le billet ?|Hast du die Fahrkarte gekauft?|Hai comprato il biglietto?|Compraste o bilhete?'),
    unit('请 / 让 + 人 + 动词', 'qǐng / ràng + rén + dòngcí',
      'Pedir / dejar que alguien haga algo|Ask / let someone do something|Demander / laisser faire|Bitten / jemanden etwas tun lassen|Chiedere / lasciar fare|Pedir / deixar fazer',
      'La persona tras 请 o 让 realiza la segunda acción. 请 es cortés. 让 puede dar permiso o una instrucción. Niega el primer verbo para negar el permiso.|The person after 请 or 让 performs the second action. 请 is polite. 让 can give permission or instructions. Negate the first verb to deny permission.|La personne après 请 ou 让 fait la seconde action. 请 est poli. 让 permet ou ordonne. Nie le premier verbe pour refuser la permission.|Die Person nach 请 oder 让 führt die zweite Handlung aus. 请 ist höflich. 让 erlaubt oder weist an. Verneine das erste Verb für ein Verbot.|La persona dopo 请 o 让 compie la seconda azione. 请 è cortese. 让 permette o ordina. Nega il primo verbo per vietare.|A pessoa depois de 请 ou 让 faz a segunda ação. 请 é cortês. 让 permite ou dá instruções. Nega o primeiro verbo para proibir.',
      '我 请 老师 帮忙。|Wǒ qǐng lǎoshī bāngmáng.|Le pido ayuda al profesor.|I ask the teacher for help.|Je demande de l’aide au professeur.|Ich bitte den Lehrer um Hilfe.|Chiedo aiuto al professore.|Peço ajuda ao professor.',
      '妈妈不让我开车。|Māma bú ràng wǒ kāichē.|Mamá no me deja conducir.|Mum won’t let me drive.|Maman ne me laisse pas conduire.|Mama lässt mich nicht fahren.|La mamma non mi lascia guidare.|A mãe não me deixa conduzir.',
      '妈妈让我给外婆打电话。|Māma ràng wǒ gěi wàipó dǎ diànhuà.|Mamá me pide que llame a la abuela materna.|Mum asks me to call my maternal grandmother.|Maman me demande d’appeler ma grand-mère maternelle.|Mama bittet mich, meine Oma mütterlicherseits anzurufen.|La mamma mi chiede di chiamare la nonna materna.|A mãe pede-me para ligar à avó materna.'),
    unit('是不是…？ / …，是吗？', 'shì bu shì / shì ma',
      '¿Es verdad que…? / ¿verdad?|Is it true…? / right?|Est-ce vrai… ? / n’est-ce pas ?|Stimmt es…? / oder?|È vero che…? / vero?|É verdade que…? / certo?',
      'Para comprobar una suposición, pon 是不是 antes del predicado o al final. También puedes cerrar con 是吗. Responde con 是啊 o corrige con 不是.|Check a guess with 是不是 before the predicate or at the end. You can also end with 是吗. Agree with 是啊 or correct with 不是.|Vérifie une hypothèse avec 是不是 avant le prédicat ou à la fin. Tu peux finir par 是吗. Confirme avec 是啊 ou rectifie avec 不是.|Prüfe eine Vermutung mit 是不是 vor dem Prädikat oder am Ende. Auch 是吗 kann am Ende stehen. Bestätige mit 是啊 oder korrigiere mit 不是.|Verifica un’ipotesi con 是不是 prima del predicato o alla fine. Puoi finire con 是吗. Conferma con 是啊 o correggi con 不是.|Confirma uma hipótese com 是不是 antes do predicado ou no fim. Também podes terminar com 是吗. Confirma com 是啊 ou corrige com 不是.',
      '你 是不是 要 去 旅行？|Nǐ shì bu shì yào qù lǚxíng?|¿Es verdad que te vas de viaje?|Is it true you’re going on a trip?|Est-ce vrai que tu pars en voyage ?|Stimmt es, dass du verreist?|È vero che parti per un viaggio?|É verdade que vais viajar?',
      '你明天走，是吗？|Nǐ míngtiān zǒu, shì ma?|Te vas mañana, ¿verdad?|You leave tomorrow, right?|Tu pars demain, c’est ça ?|Du fährst morgen, oder?|Parti domani, vero?|Partes amanhã, certo?',
      '不是，我今天走。|Bú shì, wǒ jīntiān zǒu.|No, me voy hoy.|No, I leave today.|Non, je pars aujourd’hui.|Nein, ich fahre heute.|No, parto oggi.|Não, parto hoje.'),
    unit('吗 / 谁 / 还是', 'ma / shéi / háishi',
      '¿Sí o no? ¿Quién? ¿Cuál de los dos?|Yes or no? Who? Which of the two?|Oui ou non ? Qui ? Lequel des deux ?|Ja oder nein? Wer? Welches von beiden?|Sì o no? Chi? Quale dei due?|Sim ou não? Quem? Qual dos dois?',
      'Elige según lo que quieras averiguar. 吗 pide un sí o un no, 谁 sustituye a la persona y 还是 presenta alternativas. En estas dos últimas preguntas omite 吗.|Choose what to ask. 吗 asks for yes or no, 谁 replaces a person and 还是 gives alternatives. Omit 吗 in the last two.|Choisis selon le but. 吗 demande oui ou non, 谁 remplace une personne et 还是 offre un choix. Omettre 吗 dans les deux derniers cas.|Wähle nach dem Ziel. 吗 fragt nach Ja oder Nein, 谁 ersetzt die Person und 还是 bietet Alternativen. Bei den letzten beiden entfällt 吗.|Scegli in base allo scopo. 吗 chiede sì o no, 谁 sostituisce una persona e 还是 offre alternative. Negli ultimi due casi ometti 吗.|Escolhe conforme o objetivo. 吗 pede sim ou não, 谁 substitui a pessoa e 还是 oferece alternativas. Nos últimos dois casos omite 吗.',
      '你 买 车票 了 吗？|Nǐ mǎi chēpiào le ma?|¿Has comprado el billete?|Have you bought the ticket?|As-tu acheté le billet ?|Hast du die Fahrkarte gekauft?|Hai comprato il biglietto?|Compraste o bilhete?',
      '谁买车票？|Shéi mǎi chēpiào?|¿Quién compra el billete?|Who buys the ticket?|Qui achète le billet ?|Wer kauft die Fahrkarte?|Chi compra il biglietto?|Quem compra o bilhete?',
      '你坐火车还是坐飞机？|Nǐ zuò huǒchē háishi zuò fēijī?|¿Vas en tren o en avión?|Are you taking the train or flying?|Tu prends le train ou l’avion ?|Fährst du mit dem Zug oder fliegst du?|Vai in treno o in aereo?|Vais de comboio ou de avião?'),
  ],
};

const byLesson = build => Object.fromEntries([9, 10].map(n => [n, build(n)]));
const overview = {
  9: tr('Comenta cómo ha cambiado el tiempo, explica cómo llegar y propón un plan.|Discuss the change in weather, explain how to get there and suggest a plan.|Parle du changement de temps, explique le trajet et propose un plan.|Beschreibe den Wetterwechsel, erkläre den Weg und schlage etwas vor.|Descrivi il cambiamento del tempo, spiega il tragitto e proponi un piano.|Fala da mudança do tempo, explica o trajeto e faz uma proposta.'),
  10: tr('Cuenta qué has hecho, pide ayuda y confirma los planes para las fiestas.|Say what you’ve done, ask for help and check holiday plans.|Raconte ce que tu as fait, demande de l’aide et vérifie les projets de fête.|Berichte, was du getan hast, bitte um Hilfe und prüfe die Festpläne.|Racconta cosa hai fatto, chiedi aiuto e verifica i programmi per le feste.|Conta o que fizeste, pede ajuda e confirma os planos para as festas.'),
};

const review = [
  ['节日', '今天圣诞节。|Jīntiān Shèngdànjié.|Hoy es Navidad.|Today is Christmas.|C’est Noël aujourd’hui.|Heute ist Weihnachten.|Oggi è Natale.|Hoje é Natal.', 'Predicado nominal|Nominal predicate|Prédicat nominal|Nominalprädikat|Predicato nominale|Predicado nominal'],
  ['很 + 形容词', '天气很冷。|Tiānqì hěn lěng.|Hace frío.|It’s cold.|Il fait froid.|Es ist kalt.|Fa freddo.|Está frio.', 'Predicado adjetival|Adjectival predicate|Prédicat adjectival|Adjektivisches Prädikat|Predicato aggettivale|Predicado adjetival'],
  ['动词 + 宾语', '我买礼物。|Wǒ mǎi lǐwù.|Compro regalos.|I buy gifts.|J’achète des cadeaux.|Ich kaufe Geschenke.|Compro regali.|Compro presentes.', 'Predicado verbal|Verbal predicate|Prédicat verbal|Verbalprädikat|Predicato verbale|Predicado verbal'],
  ['外婆 + 身体很好', '外婆身体很好。|Wàipó shēntǐ hěn hǎo.|La abuela materna está muy bien de salud.|My maternal grandmother is in very good health.|Ma grand-mère maternelle est en très bonne santé.|Meine Oma mütterlicherseits ist sehr gesund.|Mia nonna materna sta molto bene.|A minha avó materna tem muito boa saúde.', 'Predicado con sujeto y predicado propios|Subject–predicate phrase as predicate|Prédicat avec son propre sujet|Prädikat mit eigenem Subjekt|Predicato con soggetto proprio|Predicado com sujeito próprio'],
].map(([formula, line, title], i) => {
  const e = example(line);
  return { id: 's'+(i+1), formula, title: tr(title), example: e.zh, examplePinyin: e.pinyin, exampleTranslation: e.translation };
});

export const grammar = byLesson(n => ({
  intro: overview[n],
  patterns: lessons[n].map(({pattern, pinyin, translation, explanation, examples}, i) => ({
    id: 'p'+(i+1), pattern, pinyin, translation, explanation, examples,
    practice: { questions: examples.slice(0, 2).map((e, j) => {
      const offset = (n+i+j*2)%3;
      const options = [0,1,2].map(k => examples[(k+offset)%3].zh);
      return { prompt: e.translation, options, answerIndex: options.indexOf(e.zh) };
    }) },
  })),
  structures: n === 10 ? review : lessons[n].slice(0,3).map((p,i) => ({
    id: 's'+(i+1), title: p.translation, formula: p.pattern, note: p.explanation,
    example: p.examples[2].zh, examplePinyin: p.examples[2].pinyin, exampleTranslation: p.examples[2].translation,
  })),
  tip: Object.fromEntries(Object.entries(n === 9
    ? tr('Contrasta el antes y el ahora.|Compare then and now.|Compare avant et maintenant.|Vergleiche früher und heute.|Confronta prima e adesso.|Compara antes e agora.')
    : tr('Seis formas de preguntar|Six ways to ask|Six façons de demander|Sechs Frageformen|Sei modi di chiedere|Seis formas de perguntar')).map(([lang,label]) => [lang, label + (n === 9 ? ' 以前很热，现在凉快了。' : ' ① 你去吗？ ② 谁去？ ③ 你去不去？ ④ 你去还是他去？ ⑤ 你去了没有？ ⑥ 你去，是吗？')])),
}));

const focus = byLesson(n => (n === 9 ? [0,1,2] : [0,2,3]).map(i => lessons[n][i]));
export const introductions = byLesson(n => ({ overview: overview[n], goals: n === 9 ? [
  tr('Describir cambios|Describe changes|Décrire un changement|Veränderungen beschreiben|Descrivere cambiamenti|Descrever mudanças'),
  tr('Explicar un trayecto|Explain a journey|Expliquer un trajet|Einen Weg erklären|Spiegare un tragitto|Explicar um trajeto'),
  tr('Hablar de habilidades|Talk about skills|Parler de compétences|Über Fähigkeiten sprechen|Parlare di capacità|Falar de capacidades'),
] : [
  tr('Preguntar qué ocurrió|Ask what happened|Demander ce qui s’est passé|Nach Ereignissen fragen|Chiedere cosa è successo|Perguntar o que aconteceu'),
  tr('Pedir ayuda|Ask for help|Demander de l’aide|Um Hilfe bitten|Chiedere aiuto|Pedir ajuda'),
  tr('Confirmar un plan|Check a plan|Confirmer un projet|Einen Plan bestätigen|Confermare un piano|Confirmar um plano'),
] }));
export const introWorkshops = byLesson(n => ({
  examples: focus[n].map(({examples:[e]}) => [e.zh, e.pinyin, e.translation]),
}));
export const introExamples = byLesson(n => introWorkshops[n].examples[0]);
export const workshops = byLesson(n => focus[n].map(({pattern, explanation:rule, examples, tokens}, i) => {
  const forms = [examples[1].zh.slice(0,-1)];
  if (n === 10 && i === 0) forms.push('你去哪里');
  if (n === 10 && i === 2) forms.push('你明天走是不是', '你是不是明天走');
  return { title: pattern, rule, example: examples[0].zh, tasks: [
    { prompt: examples[0].translation, tokens: [...tokens.slice(1), tokens[0]], answers: [[tokens.length-1, ...tokens.slice(1).map((_,j)=>j)]], rule },
    { prompt: examples[1].translation, forms, rule },
  ] };
}));

export const activities = byLesson(n => ({
  title: n === 9 ? tr('Tiempo y transporte|Weather and transport|Météo et transport|Wetter und Verkehr|Tempo e trasporti|Tempo e transportes') : tr('Fiestas y llamadas|Holidays and calls|Fêtes et appels|Feste und Anrufe|Feste e telefonate|Festas e chamadas'),
  intro: overview[n], start: tr('Practicar|Practise|S’entraîner|Üben|Esercitati|Praticar'),
}));

export const practice = byLesson(n => {
  const listen = (i,j) => {
    const {examples, explanation:rule} = lessons[n][i];
    return { prompt: tr('Escucha y elige la traducción.|Listen and choose the translation.|Écoute et choisis la traduction.|Hör zu und wähle die Übersetzung.|Ascolta e scegli la traduzione.|Ouve e escolhe a tradução.'),
      audio: examples[j].zh, audioPinyin: examples[j].pinyin, options: examples.map(e=>e.translation), answer: j, rule };
  };
  const gap = (i,j,key,...options) => {
    const {examples, explanation:rule} = lessons[n][i];
    return { prompt: examples[j].translation, text: examples[j].zh.replace(key,'___'), options, answer: options.indexOf(key), rule };
  };
  return n === 9 ? [
    listen(0,2), gap(1,0,'坐','坐','回','走'), gap(2,2,'不能','会','不能','能'),
    listen(3,1), gap(4,0,'怎么样','什么','几','怎么样'),
    { prompt: lessons[9][3].examples[0].translation, tokens: ['下雨','明天','可能'], answers: [[1,2,0],[2,1,0]], rule: lessons[9][3].explanation },
  ] : [
    listen(0,0), gap(1,1,'没有','了','不是','没有'), listen(2,1),
    gap(3,0,'是不是','是不是','吗','还是'), gap(4,2,'还是','吗','还是','谁'),
    { prompt: lessons[10][4].examples[1].translation, forms: ['谁买车票'], rule: lessons[10][4].explanation },
  ];
});

