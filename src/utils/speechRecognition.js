// src/utils/speechRecognition.js
// Wrapper fino sobre Web Speech API (SpeechRecognition).
//
// Soporte de navegadores (a fecha de 2026):
//   ✓ Chrome / Edge / Opera (vía webkitSpeechRecognition)
//   ✓ Safari iOS/macOS (vía SpeechRecognition)
//   ✗ Firefox (no soportado — el llamador debe avisar al usuario)
//
// La API requiere conexión a internet en la mayoría de implementaciones
// (Chrome envía el audio a servidores de Google).

const SpeechRecognitionClass =
  typeof window !== 'undefined'
    ? (window.SpeechRecognition || window.webkitSpeechRecognition)
    : null;

/** ¿Está disponible el reconocimiento de voz en este navegador? */
export function isSpeechRecognitionSupported() {
  return SpeechRecognitionClass != null;
}

/** Códigos de error tipados para que el UI muestre mensajes precisos. */
export const SpeechErrorCode = {
  UNSUPPORTED:   'unsupported',     // el navegador no soporta Web Speech
  NO_PERMISSION: 'no-permission',   // el usuario rechazó el micrófono
  NO_SPEECH:     'no-speech',       // no se detectó voz dentro del timeout
  NETWORK:       'network',         // el servicio de Google no responde
  ABORTED:       'aborted',         // el llamador canceló
  UNKNOWN:       'unknown',
};

/**
 * Reconoce una frase hablada. Devuelve una promesa con el transcript.
 *
 * @param {object} opts
 * @param {string}   [opts.lang='zh-CN']  Idioma esperado.
 * @param {number}   [opts.maxAlternatives=3]  Cuántas alternativas pedir.
 * @param {number}   [opts.timeoutMs=8000]  Timeout total antes de abortar.
 * @param {function} [opts.onControls]  Se invoca (una vez, tras arrancar) con
 *          `{ stop, abort }`. `stop()` cierra la captura y resuelve con lo
 *          reconocido hasta ese momento (para que el usuario termine cuando
 *          quiera); `abort()` cancela sin resultado.
 * @returns {Promise<{ transcript: string, alternatives: string[], confidence: number }>}
 *          La promesa se rechaza con `{ code, message }` si algo falla.
 *          Códigos posibles: ver `SpeechErrorCode`.
 */
export function recognize({ lang = 'zh-CN', maxAlternatives = 3, timeoutMs = 8000, onControls } = {}) {
  return new Promise((resolve, reject) => {
    if (!SpeechRecognitionClass) {
      reject({ code: SpeechErrorCode.UNSUPPORTED, message: 'Speech Recognition no soportado' });
      return;
    }

    const rec = new SpeechRecognitionClass();
    rec.lang = lang;
    rec.continuous = false;
    rec.interimResults = false;
    rec.maxAlternatives = maxAlternatives;

    let timer = null;
    let settled = false;
    const cleanup = () => {
      if (timer) { clearTimeout(timer); timer = null; }
    };

    rec.onresult = (event) => {
      if (settled) return;
      settled = true;
      cleanup();
      const segments = Array.from(event.results || []);
      const alternatives = [];
      for (let rank=0; rank<maxAlternatives; rank++) {
        const text = segments.map(segment => (segment[rank] || segment[0])?.transcript?.trim() || '').join('');
        if (text && !alternatives.includes(text)) alternatives.push(text);
      }
      if (!alternatives.length) {
        reject({code: SpeechErrorCode.NO_SPEECH, message: 'empty transcript'});
        return;
      }
      resolve({ transcript: alternatives[0], alternatives, confidence: segments[0]?.[0]?.confidence ?? 0 });
    };

    rec.onerror = (event) => {
      if (settled) return;
      settled = true;
      cleanup();
      // Mapear los códigos que dispara la API a los nuestros
      let code = SpeechErrorCode.UNKNOWN;
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        code = SpeechErrorCode.NO_PERMISSION;
      } else if (event.error === 'no-speech') {
        code = SpeechErrorCode.NO_SPEECH;
      } else if (event.error === 'network') {
        code = SpeechErrorCode.NETWORK;
      } else if (event.error === 'aborted') {
        code = SpeechErrorCode.ABORTED;
      }
      reject({ code, message: event.error || 'unknown' });
    };

    rec.onend = () => {
      // Si terminó sin disparar onresult ni onerror, fue un "no se detectó voz"
      if (settled) return;
      settled = true;
      cleanup();
      reject({ code: SpeechErrorCode.NO_SPEECH, message: 'no se detectó voz' });
    };

    // Timeout de seguridad: algunas implementaciones se cuelgan
    timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      try { rec.abort(); } catch (_) {}
      reject({ code: SpeechErrorCode.NO_SPEECH, message: 'timeout' });
    }, timeoutMs);

    try {
      rec.start();
      // Exponemos los controles solo tras arrancar con éxito. stop() finaliza la
      // captura → el navegador emite onresult con lo dicho hasta ahora; si no se
      // captó nada, onend lo tratará como "no se detectó voz".
      if (typeof onControls === 'function') {
        onControls({
          stop:  () => { try { rec.stop();  } catch (_) {} },
          abort: () => {
            if (settled) return;
            settled = true;
            cleanup();
            try { rec.abort(); } catch (_) {}
            reject({ code: SpeechErrorCode.ABORTED, message: 'aborted' });
          },
        });
      }
    } catch (err) {
      // start() puede tirar si ya hay un reconocimiento en curso
      settled = true;
      cleanup();
      reject({ code: err?.name === 'NotAllowedError' ? SpeechErrorCode.NO_PERMISSION : SpeechErrorCode.UNKNOWN, message: err?.message || String(err) });
    }
  });
}
