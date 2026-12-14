import { tr } from './courseText.js';

function question(prompt, options, correcta) {
  return { pregunta: tr(prompt), opciones: options.split(' '), correcta };
}
function fact(text, correcta) {
  return { afirmacion: tr(text), correcta };
}
function blank(texto, options, correcta) {
  return { texto, opciones: options.split(' '), correcta };
}

export const readings = [
  {
    id: 'rc-t9-1', tema: 9, titulo: '第一场雪',
    tituloTr: tr('La primera nevada|The first snowfall|La première neige|Der erste Schnee|La prima neve|A primeira neve'),
    hanzi: '昨天还很暖和。今天早上，我一开门就看见了雪。妹妹想去公园滑雪，可是她还不会滑雪。爸爸说下午教她。吃了午饭，雪已经化了。我们只好去游泳了。',
    pinyin: 'Zuótiān hái hěn nuǎnhuo. Jīntiān zǎoshang, wǒ yì kāi mén jiù kànjiàn le xuě. Mèimei xiǎng qù gōngyuán huáxuě, kěshì tā hái bú huì huáxuě. Bàba shuō xiàwǔ jiāo tā. Chī le wǔfàn, xuě yǐjīng huà le. Wǒmen zhǐhǎo qù yóuyǒng le.',
    traduccion: tr('Ayer todavía hacía calor. Esta mañana vi nieve nada más abrir la puerta. Mi hermana pequeña quería esquiar en el parque, pero aún no sabía. Papá dijo que le enseñaría por la tarde. Después de comer, la nieve ya se había derretido. Tuvimos que ir a nadar.|Yesterday it was still warm. This morning I saw snow as soon as I opened the door. My little sister wanted to ski in the park but didn’t know how yet. Dad said he would teach her in the afternoon. After lunch the snow had melted. We had to go swimming instead.|Hier il faisait encore doux. Ce matin, en ouvrant la porte, j’ai vu de la neige. Ma petite sœur voulait skier au parc mais ne savait pas encore skier. Papa a proposé de lui apprendre cet après-midi. Après le déjeuner, la neige avait fondu. Nous avons dû aller nager.|Gestern war es noch warm. Heute Morgen sah ich beim Öffnen der Tür Schnee. Meine kleine Schwester wollte im Park Ski fahren, konnte es aber noch nicht. Papa wollte es ihr am Nachmittag zeigen. Nach dem Mittagessen war der Schnee geschmolzen. Wir mussten stattdessen schwimmen gehen.|Ieri faceva ancora caldo. Stamattina, appena aperta la porta, ho visto la neve. Mia sorella minore voleva sciare al parco ma non sapeva ancora farlo. Papà ha detto che le avrebbe insegnato nel pomeriggio. Dopo pranzo la neve si era sciolta. Abbiamo dovuto andare a nuotare.|Ontem ainda estava calor. Hoje de manhã vi neve assim que abri a porta. A minha irmã mais nova queria esquiar no parque mas ainda não sabia. O pai disse que a ensinaria à tarde. Depois do almoço a neve já tinha derretido. Tivemos de ir nadar.'),
    preguntas: [
      question('¿Cuándo vio la nieve?|When did the narrator see snow?|Quand la neige est-elle apparue au narrateur ?|Wann sah die erzählende Person Schnee?|Quando ha visto la neve?|Quando viu a neve?', '昨天晚上 今天早上 今天下午 明天早上',1),
      question('¿Quién iba a enseñar a esquiar?|Who was going to teach skiing?|Qui devait enseigner le ski ?|Wer wollte Skifahren beibringen?|Chi doveva insegnare a sciare?|Quem ia ensinar a esquiar?', '妈妈 哥哥 妹妹 爸爸',3),
      question('¿Por qué cambiaron de plan?|Why did they change plans?|Pourquoi ont-ils changé de projet ?|Warum änderten sie den Plan?|Perché hanno cambiato programma?|Porque mudaram de planos?', '雪化了 下雨了 爸爸很忙 公园关门了',0),
    ],
    vf: [
      fact('Ayer ya hacía frío.|It was already cold yesterday.|Hier il faisait déjà froid.|Gestern war es schon kalt.|Ieri faceva già freddo.|Ontem já estava frio.',false),
      fact('La hermana quería aprender a esquiar.|The sister wanted to learn to ski.|La sœur voulait apprendre à skier.|Die Schwester wollte Skifahren lernen.|La sorella voleva imparare a sciare.|A irmã queria aprender a esquiar.',true),
      fact('Al final fueron a nadar.|They went swimming in the end.|Ils ont fini par aller nager.|Am Ende gingen sie schwimmen.|Alla fine sono andati a nuotare.|Acabaram por ir nadar.',true),
    ],
    cloze: [
      blank('昨天还很＿＿。','暖和 下雨 开门 游泳',0),
      blank('可是她还＿＿滑雪。','很 是 不会 在家',2),
      blank('我们只好去＿＿了。','滑雪 上课 买票 游泳',3),
    ],
  },
  {
    id: 'rc-t9-2', tema: 9, titulo: '九点见',
    tituloTr: tr('Nos vemos a las nueve|See you at nine|À neuf heures|Bis um neun|Ci vediamo alle nove|Até às nove'),
    hanzi: '星期六，李明和小王要去博物馆看展览。小王家离博物馆很近，他走路去。李明住在城外，坐公共汽车可能堵车。他先坐地铁，再换公共汽车。八点五十分，两个人都到了。离九点还有十分钟。',
    pinyin: 'Xīngqīliù, Lǐ Míng hé Xiǎo Wáng yào qù bówùguǎn kàn zhǎnlǎn. Xiǎo Wáng jiā lí bówùguǎn hěn jìn, tā zǒulù qù. Lǐ Míng zhù zài chéngwài, zuò gōnggòng qìchē kěnéng dǔchē. Tā xiān zuò dìtiě, zài huàn gōnggòng qìchē. Bā diǎn wǔshí fēn, liǎng ge rén dōu dào le. Lí jiǔ diǎn hái yǒu shí fēnzhōng.',
    traduccion: tr('El sábado Li Ming y Xiao Wang van a ver una exposición en el museo. Xiao Wang vive muy cerca y va andando. Li Ming vive a las afueras y en autobús podría encontrar un atasco. Primero toma el metro y luego cambia al autobús. A las ocho y cincuenta ya han llegado los dos. Faltan diez minutos para las nueve.|On Saturday Li Ming and Xiao Wang are going to an exhibition at the museum. Xiao Wang lives nearby and walks. Li Ming lives outside town and might get stuck in traffic by bus. He takes the subway first and then changes to a bus. Both have arrived by eight fifty. It’s ten minutes to nine.|Samedi, Li Ming et Xiao Wang vont voir une exposition au musée. Xiao Wang habite tout près et y va à pied. Li Ming habite hors de la ville et risque des bouchons en bus. Il prend le métro puis le bus. À huit heures cinquante, ils sont tous les deux arrivés. Il reste dix minutes avant neuf heures.|Am Samstag wollen Li Ming und Xiao Wang eine Ausstellung im Museum sehen. Xiao Wang wohnt in der Nähe und geht zu Fuß. Li Ming wohnt außerhalb und könnte mit dem Bus im Stau stehen. Er nimmt erst die U-Bahn und steigt dann in den Bus um. Um acht Uhr fünfzig sind beide da. Es sind noch zehn Minuten bis neun.|Sabato Li Ming e Xiao Wang vanno a vedere una mostra al museo. Xiao Wang abita vicino e va a piedi. Li Ming abita fuori città e in autobus rischia il traffico. Prima prende la metro e poi passa all’autobus. Alle otto e cinquanta sono arrivati entrambi. Mancano dieci minuti alle nove.|No sábado Li Ming e Xiao Wang vão ver uma exposição no museu. Xiao Wang mora perto e vai a pé. Li Ming mora fora da cidade e pode apanhar trânsito de autocarro. Primeiro vai de metro e depois muda para o autocarro. Às oito e cinquenta já chegaram os dois. Faltam dez minutos para as nove.'),
    preguntas: [
      question('¿Qué van a ver?|What are they going to see?|Que vont-ils voir ?|Was sehen sie sich an?|Cosa vanno a vedere?|O que vão ver?', '电影 京剧 展览 足球比赛',2),
      question('¿Por qué va andando Xiao Wang?|Why does Xiao Wang walk?|Pourquoi Xiao Wang marche-t-il ?|Warum geht Xiao Wang zu Fuß?|Perché Xiao Wang va a piedi?|Porque vai Xiao Wang a pé?', '家很近 没有车票 下雪了 地铁很慢',0),
      question('¿Cuánto falta para la cita de las nueve?|How early are they for nine?|Combien de temps reste-t-il avant neuf heures ?|Wie lange ist es noch bis neun?|Quanto manca alle nove?|Quanto falta para as nove?', '五分钟 十分钟 半小时 一小时',1),
    ],
    vf: [
      fact('Los dos van al mismo museo.|Both go to the same museum.|Ils vont au même musée.|Beide gehen ins gleiche Museum.|Vanno allo stesso museo.|Vão ao mesmo museu.',true),
      fact('Li Ming empieza el viaje en autobús.|Li Ming starts by bus.|Li Ming commence en bus.|Li Ming fährt zuerst Bus.|Li Ming inizia in autobus.|Li Ming começa de autocarro.',false),
      fact('Los dos llegan tarde.|Both arrive late.|Les deux arrivent en retard.|Beide kommen zu spät.|Entrambi arrivano in ritardo.|Ambos chegam atrasados.',false),
    ],
    cloze: [
      blank('他先坐＿＿，再换公共汽车。','飞机 船 地铁 火车',2),
      blank('坐公共汽车可能＿＿。','堵车 换钱 开门 下课',0),
      blank('离九点还有＿＿。','一天 十分钟 一年 两小时',1),
    ],
  },
  {
    id: 'rc-t10-1', tema: 10, titulo: '外婆的惊喜',
    tituloTr: tr('La sorpresa de la abuela|Grandma’s surprise|La surprise de mamie|Omas Überraschung|La sorpresa della nonna|A surpresa da avó'),
    hanzi: '春节快到了。外婆住在加拿大，今年不能回家。妈妈想给她一个惊喜，让我用手机给全家人录像。弟弟唱了一首中文歌。晚上我把录像发给了外婆。第二天，外婆打电话来，说她看了三次。',
    pinyin: 'Chūnjié kuài dào le. Wàipó zhù zài Jiānádà, jīnnián bù néng huí jiā. Māma xiǎng gěi tā yí ge jīngxǐ, ràng wǒ yòng shǒujī gěi quán jiā rén lùxiàng. Dìdi chàng le yì shǒu Zhōngwén gē. Wǎnshang wǒ bǎ lùxiàng fā gěi le wàipó. Dì èr tiān, wàipó dǎ diànhuà lái, shuō tā kàn le sān cì.',
    traduccion: tr('Se acerca el Año Nuevo chino. Mi abuela materna vive en Canadá y este año no puede volver a casa. Mamá quiere sorprenderla y me pide que grabe a toda la familia con el móvil. Mi hermano pequeño cantó una canción en chino. Por la noche envié el vídeo a la abuela. Al día siguiente llamó y dijo que lo había visto tres veces.|Chinese New Year is coming. My maternal grandmother lives in Canada and can’t come home this year. Mum wants to surprise her and asks me to film the whole family on my phone. My little brother sang a song in Chinese. That evening I sent Grandma the video. The next day she called and said she had watched it three times.|Le Nouvel An chinois approche. Ma grand-mère maternelle vit au Canada et ne peut pas rentrer cette année. Maman veut lui faire une surprise et me demande de filmer toute la famille avec mon téléphone. Mon petit frère a chanté en chinois. Le soir, j’ai envoyé la vidéo à mamie. Le lendemain, elle a appelé pour dire qu’elle l’avait regardée trois fois.|Das chinesische Neujahr naht. Meine Oma mütterlicherseits lebt in Kanada und kann dieses Jahr nicht heimkommen. Mama will sie überraschen und bittet mich, die ganze Familie mit dem Handy zu filmen. Mein kleiner Bruder sang ein chinesisches Lied. Abends schickte ich Oma das Video. Am nächsten Tag rief sie an und sagte, sie habe es dreimal gesehen.|Si avvicina il capodanno cinese. Mia nonna materna vive in Canada e quest’anno non può tornare a casa. La mamma vuole farle una sorpresa e mi chiede di filmare tutta la famiglia col telefono. Mio fratello minore ha cantato una canzone in cinese. La sera ho mandato il video alla nonna. Il giorno dopo ha chiamato dicendo di averlo visto tre volte.|O Ano Novo chinês aproxima-se. A minha avó materna vive no Canadá e este ano não pode vir a casa. A mãe quer surpreendê-la e pede-me que filme toda a família com o telemóvel. O meu irmão mais novo cantou uma canção em chinês. À noite enviei o vídeo à avó. No dia seguinte ligou e disse que o tinha visto três vezes.'),
    preguntas: [
      question('¿Dónde vive la abuela?|Where does Grandma live?|Où vit mamie ?|Wo lebt Oma?|Dove vive la nonna?|Onde vive a avó?', '中国 美国 英国 加拿大',3),
      question('¿De quién fue la idea de la sorpresa?|Whose idea was the surprise?|Qui a eu l’idée de la surprise ?|Wer hatte die Idee zur Überraschung?|Chi ha pensato alla sorpresa?|De quem foi a ideia da surpresa?', '外婆 妈妈 弟弟 爸爸',1),
      question('¿Cuántas veces vio el vídeo?|How many times did she watch the video?|Combien de fois a-t-elle vu la vidéo ?|Wie oft sah sie das Video?|Quante volte ha visto il video?|Quantas vezes viu o vídeo?', '一次 两次 三次 四次',2),
    ],
    vf: [
      fact('La abuela vuelve por el Año Nuevo chino.|Grandma comes home for Chinese New Year.|Mamie rentre pour le Nouvel An chinois.|Oma kommt zum chinesischen Neujahr heim.|La nonna torna per il capodanno cinese.|A avó volta para o Ano Novo chinês.',false),
      fact('El hermano canta en chino.|The brother sings in Chinese.|Le frère chante en chinois.|Der Bruder singt auf Chinesisch.|Il fratello canta in cinese.|O irmão canta em chinês.',true),
      fact('La abuela llama esa misma noche.|Grandma calls that same evening.|Mamie appelle le soir même.|Oma ruft am selben Abend an.|La nonna chiama la sera stessa.|A avó liga nessa mesma noite.',false),
    ],
    cloze: [
      blank('＿＿快到了。','中秋节 圣诞节 国庆节 春节',3),
      blank('让我用＿＿给全家人录像。','手机 词典 课文 书',0),
      blank('弟弟唱了一首＿＿。','日记 中文歌 电子邮件 课文',1),
    ],
  },
  {
    id: 'rc-t10-2', tema: 10, titulo: '报告在哪儿？',
    tituloTr: tr('¿Dónde es la charla?|Where is the talk?|Où a lieu la conférence ?|Wo ist der Vortrag?|Dov’è la conferenza?|Onde é a palestra?'),
    hanzi: '上午十点，丁云在图书馆复习课文。她的手机响了。古波问她：“下午的报告是不是在语言学院？”丁云打开电子邮件看了看。报告原来在语言学院，现在改在文学学院了。时间没变，还是下午两点。',
    pinyin: 'Shàngwǔ shí diǎn, Dīng Yún zài túshūguǎn fùxí kèwén. Tā de shǒujī xiǎng le. Gǔ Bō wèn tā: “Xiàwǔ de bàogào shì bu shì zài Yǔyán Xuéyuàn?” Dīng Yún dǎkāi diànzǐ yóujiàn kàn le kan. Bàogào yuánlái zài Yǔyán Xuéyuàn, xiànzài gǎi zài Wénxué Xuéyuàn le. Shíjiān méi biàn, háishi xiàwǔ liǎng diǎn.',
    traduccion: tr('A las diez de la mañana Ding Yun repasa el texto en la biblioteca. Suena el móvil. Gu Bo le pregunta si la charla de la tarde es en la Facultad de Lenguas. Ding Yun consulta el correo. La charla iba a ser allí, pero la han trasladado a la Facultad de Literatura. La hora sigue siendo las dos de la tarde.|At ten in the morning Ding Yun reviews the text in the library. Her phone rings. Gu Bo asks if the afternoon talk is at the School of Languages. Ding Yun checks her email. The talk was originally there but has moved to the School of Literature. The time is still two in the afternoon.|À dix heures du matin, Ding Yun révise le texte à la bibliothèque. Son téléphone sonne. Gu Bo demande si la conférence de l’après-midi a lieu à la faculté des langues. Ding Yun consulte son courriel. La conférence devait s’y tenir mais elle a été déplacée à la faculté de littérature. L’heure reste fixée à quatorze heures.|Um zehn Uhr morgens wiederholt Ding Yun den Text in der Bibliothek. Ihr Handy klingelt. Gu Bo fragt, ob der Vortrag am Nachmittag an der Sprachfakultät stattfindet. Ding Yun prüft die E-Mail. Der Vortrag war dort geplant, wurde aber an die Literaturfakultät verlegt. Die Uhrzeit bleibt bei 14 Uhr.|Alle dieci del mattino Ding Yun ripassa il testo in biblioteca. Squilla il cellulare. Gu Bo chiede se la conferenza del pomeriggio è alla facoltà di lingue. Ding Yun controlla l’e-mail. La conferenza era prevista lì ma è stata spostata alla facoltà di letteratura. L’orario resta alle due del pomeriggio.|Às dez da manhã Ding Yun revê o texto na biblioteca. O telemóvel toca. Gu Bo pergunta se a palestra da tarde é na faculdade de línguas. Ding Yun consulta o e-mail. A palestra estava prevista para lá mas passou para a faculdade de literatura. A hora mantém-se às duas da tarde.'),
    preguntas: [
      question('¿Qué hacía Ding Yun al recibir la llamada?|What was Ding Yun doing when the call came?|Que faisait Ding Yun au moment de l’appel ?|Was tat Ding Yun beim Anruf?|Cosa faceva Ding Yun quando ha ricevuto la chiamata?|O que fazia Ding Yun quando recebeu a chamada?', '复习课文 写日记 做报告 看展览',0),
      question('¿Dónde será finalmente la charla?|Where will the talk actually take place?|Où aura finalement lieu la conférence ?|Wo findet der Vortrag nun statt?|Dove si terrà la conferenza alla fine?|Onde será afinal a palestra?', '图书馆 语言学院 文学学院 博物馆',2),
      question('¿A qué hora empieza la charla?|What time does the talk start?|À quelle heure commence la conférence ?|Wann beginnt der Vortrag?|A che ora inizia la conferenza?|A que horas começa a palestra?', '上午十点 下午两点 下午三点 晚上八点',1),
    ],
    vf: [
      fact('Gu Bo quiere confirmar el lugar.|Gu Bo wants to check the venue.|Gu Bo veut vérifier le lieu.|Gu Bo will den Ort prüfen.|Gu Bo vuole verificare il luogo.|Gu Bo quer confirmar o local.',true),
      fact('Ding Yun consulta un correo.|Ding Yun checks an email.|Ding Yun consulte un courriel.|Ding Yun prüft eine E-Mail.|Ding Yun controlla un’e-mail.|Ding Yun consulta um e-mail.',true),
      fact('También ha cambiado la hora.|The time has changed too.|L’heure a également changé.|Auch die Uhrzeit hat sich geändert.|Anche l’orario è cambiato.|A hora também mudou.',false),
    ],
    cloze: [
      blank('她的＿＿响了。','课文 手机 图书馆 同学',1),
      blank('丁云打开＿＿看了看。','作业 词典 日记 电子邮件',3),
      blank('时间没变，＿＿下午两点。','还是 可能 让 过',0),
    ],
  },
];

