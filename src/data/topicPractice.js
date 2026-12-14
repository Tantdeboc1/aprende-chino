import { practice } from './lessons9-10.js';
const languages = ['es', 'en', 'fr', 'de', 'it', 'pt'];
const tr = (line) => Object.fromEntries(line.split('|').map((value, i) => [languages[i], value]));
const choice = (prompt, options, answer, extra = {}) => ({ prompt: tr(prompt), options, answer, ...extra });
const order = (prompt, tokens, answers) => ({ prompt: tr(prompt), tokens, answers });

export const practiceLabels = {
  title: tr('Practica lo aprendido|Practice what you learned|Mets tes acquis en pratique|Übe das Gelernte|Metti in pratica ciò che hai imparato|Pratica o que aprendeste'),
  start: tr('Empezar|Start|Commencer|Starten|Inizia|Começar'),
  next: tr('Continuar|Continue|Continuer|Weiter|Continua|Continuar'),
  retry: tr('Volver a practicar|Practice again|Réessayer|Erneut üben|Riprova|Praticar de novo'),
  check: tr('Comprobar|Check|Vérifier|Prüfen|Verifica|Verificar'),
  undo: tr('Deshacer|Undo|Annuler|Rückgängig|Annulla|Desfazer'),
  correct: tr('¡Correcto!|Correct!|Bravo !|Richtig!|Esatto!|Correto!'),
  answer: tr('Respuesta correcta|Correct answer|Bonne réponse|Richtige Antwort|Risposta corretta|Resposta correta'),
  listen: tr('Reproducir audio|Play audio|Écouter|Audio abspielen|Ascolta|Ouvir'),
  transcript: tr('Ver transcripción|Show transcript|Voir la transcription|Transkript anzeigen|Mostra la trascrizione|Ver transcrição'),
  result: tr('Respuestas correctas|Correct answers|Bonnes réponses|Richtige Antworten|Risposte corrette|Respostas corretas'),
  north: tr('Norte|North|Nord|Norden|Nord|Norte'),
};

export const topicPractice = {
  ...practice,
  1: [
    choice('Escucha. ¿Qué quiere saber la persona?|Listen. What does the speaker want to know?|Écoute. Que veut savoir la personne ?|Hör zu. Was möchte die Person wissen?|Ascolta. Che cosa vuole sapere la persona?|Ouve. O que é que a pessoa quer saber?', [
      tr('Cómo estás|How you are|Comment tu vas|Wie es dir geht|Come stai|Como estás'),
      tr('Cómo te llamas|Your name|Comment tu t’appelles|Wie du heißt|Come ti chiami|Como te chamas'),
      tr('De dónde eres|Where you are from|D’où tu viens|Woher du kommst|Da dove vieni|De onde és'),
    ], 0, { audio: '你好吗？', audioPinyin: 'Nǐ hǎo ma?' }),
    order('Ordena las palabras para preguntar cómo está alguien.|Put the words in order to ask how someone is.|Remets les mots dans l’ordre pour demander à quelqu’un comment il va.|Ordne die Wörter, um zu fragen, wie es jemandem geht.|Riordina le parole per chiedere a qualcuno come sta.|Ordena as palavras para perguntar a alguém como está.', ['吗', '你', '好'], [[1, 2, 0]]),
    choice('Te preguntan 你好吗？ Di que estás bien.|Someone asks 你好吗？ Say you are well.|On te demande 你好吗？ Dis que tu vas bien.|Jemand fragt 你好吗？ Sag, dass es dir gut geht.|Ti chiedono 你好吗？ Di’ che stai bene.|Perguntam-te 你好吗？ Diz que estás bem.', ['你好吗？', '我很好。', '谢谢。'], 1),
    choice('Escucha. ¿Qué hacen al final del diálogo?|Listen. What do they do at the end of the dialogue?|Écoute. Que font-ils à la fin du dialogue ?|Hör zu. Was machen sie am Ende des Dialogs?|Ascolta. Che cosa fanno alla fine del dialogo?|Ouve. O que fazem no fim do diálogo?', [tr('Se saludan|They greet each other|Ils se saluent|Sie begrüßen sich|Si salutano all’inizio|Cumprimentam-se'), tr('Se despiden|They say goodbye|Ils se disent au revoir|Sie verabschieden sich|Si congedano|Despedem-se')], 1, {
      audio: '谢谢！\n不客气。\n再见！\n再见！',
      audioPinyin: 'Xièxie!\nBú kèqi.\nZàijiàn!\nZàijiàn!',
    }),
    choice('Te dan las gracias. Responde «De nada».|Someone thanks you. Say “You’re welcome.”|On te remercie. Réponds « De rien ».|Jemand bedankt sich. Antworte mit „Gern geschehen“.|Ti ringraziano. Rispondi «Di niente».|Agradecem-te. Responde «De nada».', ['再见！', '你好！', '不客气。'], 2, { audio: '谢谢！', audioPinyin: 'Xièxie!' }),
    choice('Termina la conversación con «Hasta luego».|End the conversation by saying goodbye.|Termine la conversation en disant au revoir.|Verabschiede dich am Ende des Gesprächs.|Concludi la conversazione dicendo «Arrivederci».|Termina a conversa dizendo «Até logo».', ['再见！', '谢谢！', '我很好。'], 0),
  ],
  2: [
    choice('Lee la presentación y elige el nombre y el país.|Read the introduction and pick the name and country.|Lis la présentation et choisis le prénom et le pays.|Lies die Vorstellung und wähle den Namen und das Land.|Leggi la presentazione e scegli il nome e il paese.|Lê a apresentação e escolhe o nome e o país.', [
      tr('Ana, China|Ana, China|Ana, Chine|Ana, China|Ana, Cina|Ana, China'),
      tr('Ana, España|Ana, Spain|Ana, Espagne|Ana, Spanien|Ana, Spagna|Ana, Espanha'),
      tr('Li, España|Li, Spain|Li, Espagne|Li, Spanien|Li, Spagna|Li, Espanha'),
    ], 1, {
      text: '我叫安娜。\n我是西班牙人。',
      pinyin: 'Wǒ jiào Ānnà.\nWǒ shì Xībānyárén.',
      hint: '安娜 (Ānnà) = Ana · 李 (Lǐ) = Li',
      rule: tr('我叫 introduce el nombre, y 我是 introduce aquí la nacionalidad.|我叫 gives the name, and 我是 gives the nationality here.|我叫 introduit le prénom, et 我是 indique ici la nationalité.|我叫 leitet den Namen ein, und 我是 gibt hier die Nationalität an.|我叫 introduce il nome, e 我是 indica qui la nazionalità.|我叫 introduz o nome, e 我是 indica aqui a nacionalidade.'),
    }),
    choice('Completa para decir «Me llamo Ana».|Complete the sentence to say “My name is Ana.”|Complète la phrase pour dire « Je m’appelle Ana ».|Ergänze den Satz: „Ich heiße Ana.“|Completa la frase per dire «Mi chiamo Ana».|Completa a frase para dizer «Chamo-me Ana».', ['叫', '是'], 0, { text: '我___安娜。', rule: tr('叫 indica cómo te llamas.|Use 叫 to give your name.|叫 sert à dire comment tu t’appelles.|Mit 叫 nennst du deinen Namen.|叫 si usa per dire come ti chiami.|叫 usa-se para dizer como te chamas.') }),
    choice('Eres de España. Responde a la pregunta.|You are from Spain. Answer the question.|Tu viens d’Espagne. Réponds à la question.|Du kommst aus Spanien. Antworte auf die Frage.|Vieni dalla Spagna. Rispondi alla domanda.|És de Espanha. Responde à pergunta.', ['我是中国人。', '我不是西班牙人。', '我不是中国人，我是西班牙人。'], 2, { text: '你是中国人吗？', pinyin: 'Nǐ shì Zhōngguórén ma?' }),
    choice('Escucha el diálogo. ¿Qué pide la segunda persona?|Listen to the dialogue. What does the second speaker ask for?|Écoute le dialogue. Que demande la deuxième personne ?|Hör dir den Dialog an. Worum bittet die zweite Person?|Ascolta il dialogo. Che cosa chiede la seconda persona?|Ouve o diálogo. O que pede a segunda pessoa?', [
      tr('Que repitan la pregunta|To hear the question again|D’entendre à nouveau la question|Dass die Frage wiederholt wird|Di risentire la domanda|Que repitam a pergunta'),
      tr('Que le digan su nombre|To be told the speaker’s name|De connaître le prénom de l’autre personne|Den Namen der anderen Person|Di sapere il nome dell’altra persona|Que lhe digam o nome da outra pessoa'),
      tr('Que le digan la hora|To be told the time|De savoir quelle heure il est|Die Uhrzeit|Di sapere che ore sono|Que lhe digam as horas'),
    ], 0, {
      audio: '你是哪国人？\n对不起，我没听懂。请再说一遍。\n好。你是哪国人？',
      audioPinyin: 'Nǐ shì nǎ guó rén?\nDuìbuqǐ, wǒ méi tīng dǒng. Qǐng zài shuō yí biàn.\nHǎo. Nǐ shì nǎ guó rén?',
    }),
    order('Ordena las palabras para preguntar «¿Puedes hablar un poco más despacio?».|Put the words in order to ask “Can you speak a little more slowly?”|Remets les mots dans l’ordre pour demander « Peux-tu parler un peu plus lentement ? »|Ordne die Wörter für „Kannst du etwas langsamer sprechen?“|Riordina le parole per chiedere «Puoi parlare un po’ più lentamente?»|Ordena as palavras para perguntar «Podes falar um pouco mais devagar?»', ['吗', '说', '你', '慢一点', '能'], [[2, 4, 1, 3, 0]]),
    choice('Han repetido la pregunta. Escucha y responde que eres de España.|They repeated the question. Listen and say you are from Spain.|On a répété la question. Écoute et réponds que tu viens d’Espagne.|Die Frage wurde wiederholt. Hör zu und antworte, dass du aus Spanien kommst.|La domanda è stata ripetuta. Ascolta e rispondi che vieni dalla Spagna.|Repetiram a pergunta. Ouve e responde que és de Espanha.', ['我叫安娜。', '我是西班牙人。', '我是中国人。'], 1, {
      audio: '你是哪国人？',
      audioPinyin: 'Nǐ shì nǎ guó rén?',
    }),
  ],
  3: [
    choice('Escucha. ¿Cuántas personas hay en su familia?|Listen. How many people are in the speaker’s family?|Écoute. Combien de personnes y a-t-il dans sa famille ?|Hör zu. Wie viele Personen sind in der Familie?|Ascolta. Quante persone ci sono nella sua famiglia?|Ouve. Quantas pessoas há na sua família?', ['3', '4', '5'], 1, { audio: '我家有四口人。', audioPinyin: 'Wǒ jiā yǒu sì kǒu rén.' }),
    choice('Completa para decir que en tu familia hay dos personas.|Complete the sentence to say there are two people in your family.|Complète la phrase pour dire qu’il y a deux personnes dans ta famille.|Ergänze den Satz: In deiner Familie sind zwei Personen.|Completa la frase per dire che in famiglia siete in due.|Completa a frase para dizer que há duas pessoas na tua família.', ['二', '两'], 1, { text: '我家有___口人。', rule: tr('Usa 两 delante del clasificador 口.|Use 两 before the classifier 口.|On emploie 两 devant le classificateur 口.|Vor dem Zählwort 口 steht 两.|Usa 两 prima del classificatore 口.|Usa 两 antes do classificador 口.') }),
    choice('Pregunta cuántas personas hay en su familia.|Ask how many people are in the other person’s family.|Demande combien de personnes il y a dans sa famille.|Frage, wie viele Personen in der Familie sind.|Chiedi quante persone ci sono nella sua famiglia.|Pergunta quantas pessoas há na família da outra pessoa.', ['你家有几口人？', '你家有四口人吗？', '你家有四口人。'], 0),
    choice('Escucha. ¿A quién presenta y qué cuenta de ella?|Listen. Who does the speaker introduce and what do they say about her?|Écoute. Qui la personne présente-t-elle et que dit-elle à son sujet ?|Hör zu. Wen stellt die Person vor und was erzählt sie über sie?|Ascolta. Chi viene presentata e che cosa viene detto di lei?|Ouve. Quem é apresentada e o que se diz sobre ela?', [tr('Su hermana mayor, que estudia en Pekín|Their older sister, who studies in Beijing|Sa grande sœur, qui étudie à Pékin|Die ältere Schwester, die in Peking studiert|La sorella maggiore, che studia a Pechino|A irmã mais velha, que estuda em Pequim'), tr('Su hermana menor, que estudia en Pekín|Their younger sister, who studies in Beijing|Sa petite sœur, qui étudie à Pékin|Die jüngere Schwester, die in Peking studiert|La sorella minore, che studia a Pechino|A irmã mais nova, que estuda em Pequim')], 0, {
      audio: '这是你姐姐吗？\n对，这是我姐姐。她在北京学习。',
      audioPinyin: 'Zhè shì nǐ jiějie ma?\nDuì, zhè shì wǒ jiějie. Tā zài Běijīng xuéxí.',
    }),
    order('Presenta a tu hermano menor.|Introduce your younger brother.|Présente ton petit frère.|Stell deinen jüngeren Bruder vor.|Presenta tuo fratello minore.|Apresenta o teu irmão mais novo.', ['弟弟', '我', '这是'], [[2, 1, 0]]),
    choice('Presenta a tu hermana mayor y di que estudia en Pekín.|Introduce your older sister and say she studies in Beijing.|Présente ta grande sœur et dis qu’elle étudie à Pékin.|Stell deine ältere Schwester vor und sag, dass sie in Peking studiert.|Presenta tua sorella maggiore e di’ che studia a Pechino.|Apresenta a tua irmã mais velha e diz que estuda em Pequim.', ['这是我妹妹。她在北京学习。', '这是我姐姐。她在北京学习。', '这是我姐姐。她不在北京学习。'], 1),
  ],
  4: [
    choice('Escucha y elige la hora.|Listen and pick the time.|Écoute et choisis l’heure.|Hör zu und wähle die Uhrzeit.|Ascolta e scegli l’ora.|Ouve e escolhe a hora.', ['03:00', '15:30', '15:00'], 2, { audio: '下午三点', audioPinyin: 'Xiàwǔ sān diǎn' }),
    order('Ordena las palabras para decir que mañana vas a la escuela a las ocho.|Order the words to say you are going to school tomorrow at eight.|Remets les mots dans l’ordre pour dire que tu vas à l’école demain à huit heures.|Ordne die Wörter: Du gehst morgen um acht zur Schule.|Riordina le parole per dire che domani vai a scuola alle otto.|Ordena as palavras para dizer que amanhã vais à escola às oito.', ['去学校', '我', '明天', '八点'], [[1, 2, 3, 0], [2, 3, 1, 0], [2, 1, 3, 0]]),
    choice('Tu agenda marca mañana a las 08:00. Responde.|Your schedule says tomorrow at 08:00. Answer the question.|Ton agenda indique demain à 8 h. Réponds.|In deinem Kalender steht morgen um 08:00 Uhr. Antworte.|La tua agenda indica domani alle 08:00. Rispondi.|A tua agenda indica amanhã às 08:00. Responde.', ['我今天八点去学校。', '我明天八点去学校。', '我明天九点去学校。'], 1, { text: '你明天几点去学校？', pinyin: 'Nǐ míngtiān jǐ diǎn qù xuéxiào?' }),
    choice('Escucha. ¿A qué hora quedan?|Listen. What time do they agree to meet?|Écoute. À quelle heure se retrouvent-ils ?|Hör zu. Um wie viel Uhr treffen sie sich?|Ascolta. A che ora si danno appuntamento?|Ouve. A que horas combinam encontrar-se?', ['3:00', '4:00', '5:00'], 1, {
      audio: '三点可以吗？\n三点不行。四点可以吗？\n好，四点见！',
      audioPinyin: 'Sān diǎn kěyǐ ma?\nSān diǎn bù xíng. Sì diǎn kěyǐ ma?\nHǎo, sì diǎn jiàn!',
    }),
    order('Pregunta si las cuatro le van bien.|Ask whether four o’clock works.|Demande si quatre heures conviennent.|Frag, ob vier Uhr passt.|Chiedi se va bene alle quattro.|Pergunta se às quatro pode ser.', ['吗', '可以', '四点'], [[2, 1, 0]]),
    choice('Te proponen las cuatro. Acepta y despídete.|They suggest four. Agree and say goodbye.|On te propose quatre heures. Accepte et dis au revoir.|Man schlägt vier Uhr vor. Sag zu und verabschiede dich.|Ti propongono le quattro. Accetta e saluta.|Sugerem as quatro. Aceita e despede-te.', ['四点不行。', '好，三点见！', '好，四点见！'], 2, { audio: '四点可以吗？', audioPinyin: 'Sì diǎn kěyǐ ma?' }),
  ],
  5: [
    choice('Lee y elige la fecha del cumpleaños (día/mes).|Read and pick the birthday (day/month).|Lis et choisis la date d’anniversaire (jour/mois).|Lies und wähle das Geburtsdatum (Tag/Monat).|Leggi e scegli la data del compleanno (giorno/mese).|Lê e escolhe a data do aniversário (dia/mês).', ['05/10', '10/05', '15/05'], 1, { text: '我的生日是五月十日。', pinyin: 'Wǒ de shēngrì shì wǔ yuè shí rì.' }),
    order('Escribe el 10 de mayo de 2026 en el orden chino.|Put May 10, 2026 in Chinese date order.|Écris le 10 mai 2026 dans l’ordre chinois.|Bringe den 10. Mai 2026 in die chinesische Datumsreihenfolge.|Scrivi il 10 maggio 2026 nell’ordine cinese.|Escreve 10 de maio de 2026 pela ordem chinesa.', ['十日', '五月', '二〇二六年'], [[2, 1, 0]]),
    choice('Tu amiga cumple años. Felicítala.|It is your friend’s birthday. Wish her a happy birthday.|C’est l’anniversaire de ton amie. Souhaite-lui un bon anniversaire.|Deine Freundin hat Geburtstag. Gratuliere ihr.|È il compleanno della tua amica. Falle gli auguri.|É o aniversário da tua amiga. Dá-lhe os parabéns.', ['祝你生日快乐！', '你的生日是几月几日？', '你多大？'], 0),
    choice('Escucha. ¿Qué fecha queda confirmada?|Listen. Which date is confirmed?|Écoute. Quelle date est confirmée ?|Hör zu. Welches Datum wird bestätigt?|Ascolta. Quale data viene confermata?|Ouve. Qual é a data confirmada?', [tr('10 de mayo|May 10|10 mai|10. Mai|10 maggio|10 de maio'), tr('11 de mayo|May 11|11 mai|11. Mai|11 maggio|11 de maio'), tr('11 de junio|June 11|11 juin|11. Juni|11 giugno|11 de junho')], 1, {
      audio: '是五月十日吗？\n不是十日，是十一日。\n好，我记住了。',
      audioPinyin: 'Shì wǔ yuè shí rì ma?\nBú shì shí rì, shì shíyī rì.\nHǎo, wǒ jìzhù le.',
    }),
    order('Pregunta si la fecha es el 10 de mayo.|Ask whether the date is May 10.|Demande si la date est le 10 mai.|Frag, ob es der 10. Mai ist.|Chiedi se la data è il 10 maggio.|Pergunta se a data é 10 de maio.', ['十日', '吗', '是', '五月'], [[2, 3, 0, 1]]),
    choice('Te dicen que es el 10. Corrige la fecha: es el 11.|They say it’s the 10th. Correct the date: it’s the 11th.|On te dit que c’est le 10. Corrige la date : c’est le 11.|Jemand sagt, es sei der Zehnte. Korrigiere das Datum: Es ist der Elfte.|Ti dicono che è il 10. Correggi la data: è l’11.|Dizem-te que é dia 10. Corrige a data: é dia 11.', ['不是十一日，是十日。', '对，是十日。', '不是十日，是十一日。'], 2, { audio: '是五月十日吗？', audioPinyin: 'Shì wǔ yuè shí rì ma?' }),
  ],
  6: [
    choice('Escucha y elige la casilla donde va el hospital. La escuela está en el centro.|Listen and pick the square for the hospital. The school is in the center.|Écoute et choisis la case de l’hôpital. L’école est au centre.|Hör zu und wähle das Feld für das Krankenhaus. Die Schule ist in der Mitte.|Ascolta e scegli la casella dell’ospedale. La scuola è al centro.|Ouve e escolhe a casa do hospital. A escola está no centro.', [
      tr('Norte|North|Nord|Norden|Nord|Norte'), tr('Oeste|West|Ouest|Westen|Ovest|Oeste'),
      tr('Este|East|Est|Osten|Est|Este'), tr('Sur|South|Sud|Süden|Sud|Sul'),
    ], 2, { audio: '医院在学校东边。', audioPinyin: 'Yīyuàn zài xuéxiào dōngbiān.', map: true }),
    choice('Completa para decir que el hospital está al este de la escuela.|Complete the sentence to say the hospital is east of the school.|Complète la phrase pour dire que l’hôpital est à l’est de l’école.|Ergänze den Satz: Das Krankenhaus liegt östlich der Schule.|Completa la frase per dire che l’ospedale è a est della scuola.|Completa a frase para dizer que o hospital fica a leste da escola.', ['跟', '在'], 1, { text: '医院___学校东边。' }),
    choice('¿Qué edificio sirve de punto de referencia?|Which building is the reference point?|Quel bâtiment sert de point de repère ?|Welches Gebäude ist der Bezugspunkt?|Quale edificio è il punto di riferimento?|Qual é o edifício que serve de referência?', ['医院', '学校'], 1, { text: '医院在学校东边。', pinyin: 'Yīyuàn zài xuéxiào dōngbiān.', rule: tr('学校东边 significa «al este de la escuela».|学校东边 means “east of the school.”|学校东边 signifie « à l’est de l’école ».|学校东边 bedeutet „östlich der Schule“.|学校东边 significa «a est della scuola».|学校东边 significa «a leste da escola».') }),
    choice('Escucha. ¿Hacia dónde giras después de seguir recto?|Listen. Which way do you turn after going straight?|Écoute. De quel côté tournes-tu après être allé tout droit ?|Hör zu. Wo biegst du ab, nachdem du geradeaus gegangen bist?|Ascolta. Da che parte giri dopo aver proseguito dritto?|Ouve. Para que lado viras depois de seguir em frente?', [tr('A la izquierda|Left|À gauche|Nach links|A sinistra|À esquerda'), tr('A la derecha|Right|À droite|Nach rechts|A destra|À direita')], 0, {
      audio: '请问，医院怎么走？\n一直走，然后往左拐。\n谢谢！',
      audioPinyin: 'Qǐngwèn, yīyuàn zěnme zǒu?\nYìzhí zǒu, ránhòu wǎng zuǒ guǎi.\nXièxie!',
    }),
    order('Pregunta cómo se llega al hospital.|Ask how to get to the hospital.|Demande le chemin de l’hôpital.|Frag nach dem Weg zum Krankenhaus.|Chiedi come si arriva all’ospedale.|Pergunta como se vai para o hospital.', ['走', '医院', '怎么'], [[1, 2, 0]]),
    choice('Indica que se gira a la derecha en la entrada de la escuela.|Say to turn right at the school entrance.|Indique qu’il faut tourner à droite à l’entrée de l’école.|Sag, dass man am Schuleingang rechts abbiegt.|Di’ di girare a destra all’ingresso della scuola.|Indica que se vira à direita à entrada da escola.', ['在学校门口往左拐。', '在学校门口往右拐。', '一直走。'], 1),
  ],
  7: [
    choice('Escucha y elige el precio en yuanes.|Listen and pick the price in yuan.|Écoute et choisis le prix en yuans.|Hör zu und wähle den Preis in Yuan.|Ascolta e scegli il prezzo in yuan.|Ouve e escolhe o preço em yuan.', ['18 ¥', '80 ¥', '88 ¥'], 1, { audio: '这件衣服八十块。', audioPinyin: 'Zhè jiàn yīfu bāshí kuài.' }),
    choice('Elige el clasificador para un par de pantalones.|Pick the classifier for a pair of pants.|Choisis le classificateur pour un pantalon.|Wähle das Zählwort für eine Hose.|Scegli il classificatore per un paio di pantaloni.|Escolhe o classificador para um par de calças.', ['件', '条', '斤'], 1, { text: '我想买一___裤子。', rule: tr('条 se usa con 裤子.|Use 条 with 裤子.|On emploie 条 avec 裤子.|Für 裤子 verwendet man 条.|Con 裤子 si usa 条.|Usa-se 条 com 裤子.') }),
    choice('Elige cómo preguntar el precio y luego decir que te los llevas.|Pick what to say to ask the price and then buy the pants.|Choisis quoi dire pour demander le prix puis acheter le pantalon.|Wähle, wie du nach dem Preis fragst und die Hose dann kaufst.|Scegli come chiedere il prezzo e poi dire che compri i pantaloni.|Escolhe como perguntar o preço e depois dizer que levas as calças.', ['这条裤子多少钱？ / 我买这条。', '我买这条。 / 这条裤子多少钱？', '这条裤子多少钱？ / 我不买。'], 0),
    choice('Escucha. ¿Por qué pide otra prenda la clienta?|Listen. Why does the customer ask for another item?|Écoute. Pourquoi la cliente demande-t-elle un autre vêtement ?|Hör zu. Warum bittet die Kundin um ein anderes Kleidungsstück?|Ascolta. Perché la cliente chiede un altro capo?|Ouve. Porque pede a cliente outra peça?', [tr('Le queda grande|It’s too big|Il est trop grand|Es ist zu groß|È troppo grande|Fica-lhe grande'), tr('Es muy cara|It’s too expensive|Il est trop cher|Es ist zu teuer|È troppo caro|É demasiado cara'), tr('Le queda pequeña|It’s too small|Il est trop petit|Es ist zu klein|È troppo piccolo|Fica-lhe pequena')], 2, {
      audio: '这件太小了。有大一点的吗？\n有，你可以试试这件。\n谢谢！',
      audioPinyin: 'Zhè jiàn tài xiǎo le. Yǒu dà yìdiǎn de ma?\nYǒu, nǐ kěyǐ shìshi zhè jiàn.\nXièxie!',
    }),
    order('Pide una prenda un poco más grande.|Ask for a slightly bigger garment.|Demande un vêtement un peu plus grand.|Frag nach einem etwas größeren Kleidungsstück.|Chiedi un capo un po’ più grande.|Pede uma peça um pouco maior.', ['吗', '大一点', '有', '的'], [[2, 1, 3, 0]]),
    choice('Te queda grande. Pide otra un poco más pequeña.|It’s too big. Ask for a slightly smaller one.|C’est trop grand. Demandes-en un un peu plus petit.|Es ist dir zu groß. Frag nach einem etwas kleineren.|È troppo grande. Chiedine uno un po’ più piccolo.|Fica-te grande. Pede uma peça um pouco menor.', ['有小一点的吗？', '有大一点的吗？', '这件多少钱？'], 0),
  ],
  8: [
    choice('Escucha y elige los dos síntomas que menciona el médico.|Listen and pick the two symptoms the doctor mentions.|Écoute et choisis les deux symptômes mentionnés par le médecin.|Hör zu und wähle die zwei Symptome, die der Arzt nennt.|Ascolta e scegli i due sintomi citati dal medico.|Ouve e escolhe os dois sintomas que o médico menciona.', [
      tr('Dolor de cabeza y fiebre|Headache and fever|Mal de tête et fièvre|Kopfschmerzen und Fieber|Mal di testa e febbre|Dor de cabeça e febre'),
      tr('Dolor de barriga y fiebre|Stomachache and fever|Mal de ventre et fièvre|Bauchschmerzen und Fieber|Mal di pancia e febbre|Dor de barriga e febre'),
      tr('Dolor de cabeza y de barriga|Headache and stomachache|Mal de tête et de ventre|Kopf- und Bauchschmerzen|Mal di testa e di pancia|Dor de cabeça e de barriga'),
    ], 2, { audio: '你头疼还是肚子疼？', audioPinyin: 'Nǐ tóuténg háishi dùzi téng?' }),
    choice('Completa para decir que te duele un poco la cabeza.|Complete the sentence to say you have a slight headache.|Complète la phrase pour dire que tu as un peu mal à la tête.|Ergänze den Satz: Du hast ein bisschen Kopfschmerzen.|Completa la frase per dire che hai un leggero mal di testa.|Completa a frase para dizer que te dói um pouco a cabeça.', ['一点儿', '有点儿'], 1, { text: '我___头疼。', rule: tr('有点儿 va antes de 头疼 en esta frase.|有点儿 goes before 头疼 in this sentence.|Ici, 有点儿 se place devant 头疼.|Hier steht 有点儿 vor 头疼.|Qui 有点儿 precede 头疼.|Nesta frase, 有点儿 vem antes de 头疼.') }),
    choice('El médico pregunta. Responde que te duele un poco la cabeza.|The doctor asks. Say you have a slight headache.|Le médecin pose la question. Dis que tu as un peu mal à la tête.|Der Arzt fragt. Sag, dass du ein bisschen Kopfschmerzen hast.|Il medico ti fa una domanda. Di’ che hai un leggero mal di testa.|O médico faz a pergunta. Diz que te dói um pouco a cabeça.', ['我有点儿头疼。', '我有点儿肚子疼。', '我不头疼。'], 0, { text: '你头疼还是肚子疼？', pinyin: 'Nǐ tóuténg háishi dùzi téng?' }),
    choice('Escucha. ¿Desde hace cuántos días le duele la cabeza?|Listen. How many days has the speaker had a headache?|Écoute. Depuis combien de jours la personne a-t-elle mal à la tête ?|Hör zu. Seit wie vielen Tagen hat die Person Kopfschmerzen?|Ascolta. Da quanti giorni ha mal di testa?|Ouve. Há quantos dias é que a pessoa tem dores de cabeça?', ['1', '2', '3'], 1, {
      audio: '你哪儿疼？\n我头疼。\n你头疼几天了？\n我头疼两天了。',
      audioPinyin: 'Nǐ nǎr téng?\nWǒ tóuténg.\nNǐ tóuténg jǐ tiān le?\nWǒ tóuténg liǎng tiān le.',
    }),
    order('Di que te duele la cabeza desde hace dos días.|Say you’ve had a headache for two days.|Dis que tu as mal à la tête depuis deux jours.|Sag, dass du seit zwei Tagen Kopfschmerzen hast.|Di’ che hai mal di testa da due giorni.|Diz que tens dores de cabeça há dois dias.', ['两天', '了', '我', '头疼'], [[2, 3, 0, 1]]),
    choice('Escucha y responde que tienes fiebre desde hace tres días.|Listen and say you’ve had a fever for three days.|Écoute et dis que tu as de la fièvre depuis trois jours.|Hör zu und sag, dass du seit drei Tagen Fieber hast.|Ascolta e di’ che hai la febbre da tre giorni.|Ouve e diz que tens febre há três dias.', ['我发烧两天了。', '我头疼三天了。', '我发烧三天了。'], 2, { audio: '你发烧几天了？', audioPinyin: 'Nǐ fāshāo jǐ tiān le?' }),
  ],
};
