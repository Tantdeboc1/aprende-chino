import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { tr } from '../data/courseText.js';
import { loc } from '../utils/loc.js';

const copy = {
  try: tr('Prueba una frase antes de empezar|Try a phrase first|Essaie une phrase|Erst einen Satz ausprobieren|Prova una frase|Experimenta uma frase'),
  prompt: tr('Pregunta «¿Cómo estás?»|Ask “How are you?”|Demande « Comment vas-tu ? »|Frage „Wie geht es dir?“|Chiedi «Come stai?»|Pergunta «Como estás?»'),
  hint: tr('Empieza por 你 y termina con 吗.|Start with 你 and end with 吗.|Commence par 你 et termine par 吗.|Beginne mit 你 und ende mit 吗.|Inizia con 你 e termina con 吗.|Começa por 你 e termina com 吗.'),
  ok: tr('¡Bien! 吗 convierte el saludo en pregunta.|Correct! 吗 turns the greeting into a question.|Bravo ! 吗 transforme le salut en question.|Richtig! 吗 macht aus dem Gruß eine Frage.|Bene! 吗 trasforma il saluto in domanda.|Muito bem! 吗 transforma a saudação numa pergunta.'),
  start: tr('Estudiar como invitado|Study as a guest|Étudier en invité|Als Gast lernen|Studia come ospite|Estudar como convidado'),
  local: tr('El progreso se guarda en este dispositivo. Puedes editar tu perfil después.|Progress stays on this device. Edit your profile later.|Progression sur cet appareil. Profil modifiable ensuite.|Fortschritt auf diesem Gerät. Profil später änderbar.|Progressi su questo dispositivo. Profilo modificabile in seguito.|Progresso neste dispositivo. Podes editar o perfil depois.'),
};
export default function FirstPhrase({ onStudy }) {
  const { i18n } = useTranslation();
  const t = key => loc(copy[key], i18n.language);
  const [picked, setPicked] = useState('');
  return <details className="rounded-xl border border-[var(--hair)] p-3 text-center">
    <summary className="cursor-pointer font-semibold">{t('try')}</summary>
    <p className="my-3">{t('prompt')}</p>
    <div className="flex justify-center gap-2">
      {['你好', '你好吗', '好你吗'].map(value => <button type="button" lang="zh-Hans" className="font-cn text-xl p-3 rounded-lg bg-[var(--paper-hi)] border border-[var(--hair)]"
        key={value} aria-pressed={picked === value} onClick={() => setPicked(value)}>{value}</button>)}
    </div>
    <p role="status" className="my-2">{picked && (picked === '你好吗' ? 'Nǐ hǎo ma? · ' + t('ok') : t('hint'))}</p>
    {picked === '你好吗' && onStudy && <>
      <p className="text-sm">{t('local')}</p>
      <button type="button" className="mt-2 p-3 rounded-lg font-bold bg-[var(--jade)] text-white" onClick={onStudy}>{t('start')}</button>
    </>}
  </details>;
}
