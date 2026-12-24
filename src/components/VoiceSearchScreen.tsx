import {useEffect, useRef, useState} from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Clock,
  Globe,
  Keyboard,
  Lightbulb,
  Loader2,
  MapPin,
  Mic,
  MicOff,
  Volume2,
  Wrench,
} from 'lucide-react';
import {DRC_LANGUAGES, VOICE_EXAMPLES_MULTILANG, t} from '../i18n/translations';
import type {
  AppLanguage,
  ParsedVoiceResult,
  Province,
  Quartier,
  ServiceId,
} from '../types/tumaini';

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: {error: string}) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<{
    isFinal: boolean;
    0: {transcript: string};
  }>;
}

interface VoiceSearchScreenProps {
  defaultProvince: Province;
  defaultQuartier: Quartier;
  defaultLanguage: AppLanguage;
  onBack: () => void;
  onApplySearch: (
    serviceId: ServiceId | 'all',
    province?: Province | null,
    quartier?: Quartier | null,
    rawQuery?: string,
  ) => void;
}

const WAVE_BARS = [
  {h: 18, c: '#7EE2B8', d: '0ms'},
  {h: 34, c: '#45CC8A', d: '120ms'},
  {h: 58, c: '#16B364', d: '240ms'},
  {h: 42, c: '#0B7A3E', d: '80ms'},
  {h: 26, c: '#95E8C3', d: '320ms'},
  {h: 48, c: '#16B364', d: '180ms'},
  {h: 64, c: '#0B7A3E', d: '40ms'},
  {h: 30, c: '#5AD49A', d: '280ms'},
  {h: 52, c: '#FFB800', d: '140ms'},
  {h: 38, c: '#E59B00', d: '260ms'},
  {h: 60, c: '#16B364', d: '90ms'},
  {h: 24, c: '#86E5BC', d: '360ms'},
  {h: 46, c: '#0B7A3E', d: '210ms'},
  {h: 32, c: '#45CC8A', d: '60ms'},
  {h: 20, c: '#95E8C3', d: '300ms'},
];

const PLACEHOLDER_BY_LANG: Record<AppLanguage, string> = {
  fr: 'Ex. : Un plombier à Gombe, Kinshasa',
  ln: 'Ndakisa : Fundi ya mayi na Limete',
  sw: 'Mfano : Fundi wa umeme Kenya Lubumbashi',
  lua: 'Tshilejilu : Muenji wa mayi mu Mbuji-Mayi',
  kg: 'Mbandu : Musadi ya kura na Matadi',
};

export function VoiceSearchScreen({
  defaultProvince,
  defaultQuartier,
  defaultLanguage,
  onBack,
  onApplySearch,
}: VoiceSearchScreenProps) {
  const [lang, setLang] = useState<AppLanguage>(defaultLanguage);
  const [listening, setListening] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [showTextInput, setShowTextInput] = useState(false);
  const [typedQuery, setTypedQuery] = useState('');
  const [transcript, setTranscript] = useState(
    PLACEHOLDER_BY_LANG[defaultLanguage].replace(/^(Ex\.|Ndakisa|Mfano|Tshilejilu|Mbandu)\s*:\s*/i, ''),
  );
  const [parsed, setParsed] = useState<ParsedVoiceResult | null>({
    serviceId: 'plomberie',
    serviceLabel: 'Plomberie',
    province: defaultProvince,
    quartier: defaultQuartier,
    urgency: 'Dès que possible',
    summary: `Demande de plomberie à ${defaultQuartier} (${defaultProvince})`,
  });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [speechSupported, setSpeechSupported] = useState(true);

  const ui = t(lang);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const latestTranscriptRef = useRef(transcript);

  useEffect(() => {
    latestTranscriptRef.current = transcript;
  }, [transcript]);

  useEffect(() => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setSpeechSupported(false);
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore cleanup error
        }
      }
    };
  }, []);

  async function analyzeWithServer(text: string, targetLang: AppLanguage) {
    const clean = text.trim();
    if (!clean) return;

    setAnalyzing(true);
    setErrorMsg(null);
    setTranscript(clean);

    try {
      const res = await fetch('/api/parse-voice', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({text: clean, lang: targetLang}),
      });
      const data = await res.json();
      if (!res.ok) {
        setParsed(null);
        setErrorMsg(
          typeof data?.error === 'string'
            ? data.error
            : "Impossible d'analyser votre demande. Réessayez.",
        );
        return;
      }
      setParsed(data as ParsedVoiceResult);
    } catch {
      setParsed(null);
      setErrorMsg(
        'Connexion impossible au service vocal. Vérifiez votre réseau ou tapez votre recherche.',
      );
    } finally {
      setAnalyzing(false);
    }
  }

  function startOrStopListening() {
    setErrorMsg(null);
    if (listening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore stop error
        }
      }
      setListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setSpeechSupported(false);
      setShowTextInput(true);
      setErrorMsg(
        'La dictée micro n’est pas disponible sur ce navigateur. Tapez votre demande ou touchez un exemple.',
      );
      return;
    }

    try {
      const recognition = new SpeechRec();
      const langMeta = DRC_LANGUAGES.find((l) => l.code === lang);
      recognition.lang = langMeta?.speechLocale ?? 'fr-CD';
      recognition.continuous = false;
      recognition.interimResults = true;

      let finalCaptured = '';

      recognition.onresult = (event) => {
        let combined = '';
        for (let i = 0; i < event.results.length; i += 1) {
          combined += event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalCaptured = combined.trim();
          }
        }
        setTranscript(combined.trim());
      };

      recognition.onerror = (event) => {
        setListening(false);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setErrorMsg(
            'Autorisez le microphone ou tapez votre demande ci-dessous.',
          );
          setShowTextInput(true);
        } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
          setErrorMsg('Micro interrompu. Essayez encore ou choisissez un exemple.');
        }
      };

      recognition.onend = () => {
        setListening(false);
        const textToAnalyze = (finalCaptured || latestTranscriptRef.current).trim();
        if (textToAnalyze && finalCaptured) {
          void analyzeWithServer(textToAnalyze, lang);
        }
      };

      recognitionRef.current = recognition;
      setListening(true);
      setTranscript('');
      recognition.start();
    } catch {
      setListening(false);
      setShowTextInput(true);
      setErrorMsg('Impossible de démarrer le micro. Tapez votre demande ou touchez un exemple.');
    }
  }

  function handleTypedSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!typedQuery.trim()) return;
    void analyzeWithServer(typedQuery.trim(), lang);
  }

  function handleConfirm() {
    if (parsed) {
      onApplySearch(
        parsed.serviceId,
        parsed.province ?? defaultProvince,
        parsed.quartier ?? defaultQuartier,
        transcript,
      );
    } else {
      onApplySearch('all', defaultProvince, defaultQuartier, transcript);
    }
  }

  return (
    <div className="animate-screen-in mx-auto max-w-2xl space-y-5 pb-10">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Retour"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-slate-200/80 bg-white text-[#10243E] shadow-xs transition hover:border-[#0B7A3E]/40 active:scale-95"
        >
          <ArrowLeft size={20} />
        </button>

        <div className="min-w-0 text-center">
          <h1 className="font-display text-xl font-extrabold text-[#10243E]">
            {ui.voiceTitle}
          </h1>
          <p className="text-xs text-slate-500 sm:text-sm">{ui.voiceSubtitle}</p>
        </div>

        <span className="w-11 shrink-0" aria-hidden="true" />
      </div>

      {/* 5 DRC Languages selector */}
      <div
        className="no-scrollbar flex items-center justify-center gap-1.5 overflow-x-auto pb-0.5"
        role="group"
        aria-label="Langue vocale"
      >
        <Globe size={15} className="mr-0.5 shrink-0 text-[#0B7A3E]" aria-hidden="true" />
        {DRC_LANGUAGES.map((item) => {
          const active = lang === item.code;
          return (
            <button
              key={item.code}
              type="button"
              onClick={() => setLang(item.code)}
              className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-xl px-3 text-xs font-bold transition ${
                active
                  ? 'bg-[#0B7A3E] text-white shadow-xs'
                  : 'border border-slate-200/80 bg-white text-slate-700 hover:border-[#0B7A3E]/40'
              }`}
              title={`${item.label} (${item.roleLabel})`}
            >
              {item.shortLabel} · {item.label}
            </button>
          );
        })}
      </div>

      {/* Main voice panel */}
      <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
        {/* Waveform & mic trigger */}
        <div className="relative flex flex-col items-center justify-center bg-gradient-to-b from-[#E7F8EE] via-[#F4FBF6] to-white px-5 pt-9 pb-7">
          <div className="flex items-center justify-center gap-1.5 sm:gap-2">
            {WAVE_BARS.slice(0, 7).map((bar, idx) => (
              <span
                key={`l-${idx}`}
                className={`w-1.5 rounded-full sm:w-2 ${
                  listening || analyzing ? 'animate-wave-bar' : 'animate-wave-idle'
                }`}
                style={{
                  height: `${bar.h}px`,
                  backgroundColor: bar.c,
                  animationDelay: bar.d,
                }}
              />
            ))}

            <button
              type="button"
              onClick={startOrStopListening}
              aria-label={listening ? 'Arrêter l’écoute' : 'Commencer à parler'}
              className="relative mx-2 flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#16B364] to-[#0B7A3E] text-white shadow-xl shadow-[#0B7A3E]/30 transition hover:scale-105 active:scale-95 sm:mx-4 sm:h-28 sm:w-28"
            >
              {listening && (
                <span
                  className="animate-mic-ripple pointer-events-none absolute inset-0 rounded-full border-4 border-[#16B364]"
                  aria-hidden="true"
                />
              )}
              {analyzing ? (
                <Loader2 size={38} className="animate-spin" />
              ) : listening ? (
                <MicOff size={38} />
              ) : (
                <Mic size={40} />
              )}
            </button>

            {WAVE_BARS.slice(8).map((bar, idx) => (
              <span
                key={`r-${idx}`}
                className={`w-1.5 rounded-full sm:w-2 ${
                  listening || analyzing ? 'animate-wave-bar' : 'animate-wave-idle'
                }`}
                style={{
                  height: `${bar.h}px`,
                  backgroundColor: bar.c,
                  animationDelay: bar.d,
                }}
              />
            ))}
          </div>

          <h2 className="mt-6 font-display text-lg font-extrabold text-[#10243E]">
            {analyzing
              ? ui.voiceAnalyzing
              : listening
                ? ui.voiceListening
                : speechSupported
                  ? ui.voiceTapToSpeak
                  : 'Choisissez un exemple ou tapez'}
          </h2>

          <p className="mt-2 max-w-md text-center text-[15px] font-medium text-slate-600">
            {transcript ? `« ${transcript} »` : PLACEHOLDER_BY_LANG[lang]}
          </p>
        </div>

        {/* Parsed results & actions */}
        <div className="space-y-4 border-t border-slate-100 p-5 sm:p-6">
          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
            >
              <AlertCircle size={18} className="mt-0.5 shrink-0 text-amber-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {parsed && (
            <div className="space-y-2.5">
              <p className="text-sm font-bold text-[#10243E]">{ui.voiceUnderstood}</p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-[#F4F7F5] px-4 py-3 text-sm">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#10243E]">
                  <Wrench size={16} className="text-[#0B7A3E]" />
                  <span className="text-[#0B7A3E]">{parsed.serviceLabel}</span>
                </span>
                <span aria-hidden="true" className="hidden text-slate-300 sm:inline">
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#10243E]">
                  <MapPin size={16} className="text-[#2563EB]" />
                  <span>
                    {parsed.province ?? defaultProvince}
                    {(parsed.quartier ?? defaultQuartier)
                      ? ` · ${parsed.quartier ?? defaultQuartier}`
                      : ''}
                  </span>
                </span>
                <span aria-hidden="true" className="hidden text-slate-300 sm:inline">
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
                  <Clock size={16} className="text-[#E59B00]" />
                  {parsed.urgency}
                </span>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleConfirm}
            disabled={analyzing}
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#0B7A3E] px-6 py-3.5 text-base font-bold text-white shadow-md shadow-[#0B7A3E]/20 transition hover:bg-[#096432] active:scale-[0.98] disabled:opacity-60"
          >
            {analyzing ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                {ui.voiceAnalyzing}
              </>
            ) : (
              ui.voiceFindBtn
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowTextInput((prev) => !prev)}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl text-sm font-bold text-[#0B7A3E] transition hover:bg-[#E8F6EE]"
          >
            <Keyboard size={17} />
            {showTextInput ? 'Masquer la saisie' : ui.voiceTypeBtn}
          </button>

          {showTextInput && (
            <form onSubmit={handleTypedSubmit} className="flex gap-2">
              <input
                type="text"
                maxLength={500}
                value={typedQuery}
                onChange={(e) => setTypedQuery(e.target.value)}
                placeholder={PLACEHOLDER_BY_LANG[lang]}
                className="min-h-[48px] flex-1 rounded-2xl border border-slate-200 bg-[#F4F7F5] px-4 text-sm text-[#10243E] placeholder:text-slate-400 focus:border-[#0B7A3E] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={analyzing || !typedQuery.trim()}
                className="min-h-[48px] shrink-0 rounded-2xl bg-[#10243E] px-5 text-sm font-bold text-white transition hover:bg-[#193458] disabled:opacity-50"
              >
                OK
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Examples in all 5 DRC languages */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <h2 className="font-display text-sm font-extrabold text-[#10243E]">
          {ui.voiceExamplesTitle}
        </h2>
        <div className="mt-3 divide-y divide-slate-100">
          {VOICE_EXAMPLES_MULTILANG.map((ex) => (
            <button
              key={ex.text}
              type="button"
              onClick={() => {
                setLang(ex.lang);
                void analyzeWithServer(ex.text, ex.lang);
              }}
              className="flex min-h-[50px] w-full items-center justify-between gap-3 py-2.5 text-left transition hover:text-[#0B7A3E]"
            >
              <span className="flex min-w-0 items-center gap-3 text-[15px] font-medium text-[#10243E]">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E8F6EE] text-[#0B7A3E]">
                  <Volume2 size={17} />
                </span>
                <span className="truncate">{ex.text}</span>
              </span>
              <span className="shrink-0 text-xs font-semibold text-slate-500 whitespace-nowrap">
                {ex.serviceLabel}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Footer tip */}
      <p className="flex items-center justify-center gap-2 text-center text-sm text-slate-600">
        <Lightbulb size={16} className="shrink-0 text-[#FFB800]" />
        <span>{ui.voiceTip}</span>
      </p>
    </div>
  );
}
