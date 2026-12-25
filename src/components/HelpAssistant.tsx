import {useEffect, useRef, useState} from 'react';
import {
  ArrowRight,
  BookOpen,
  HelpCircle,
  Loader2,
  MessageSquareText,
  Search,
  Send,
  X,
} from 'lucide-react';
import {
  HELP_FAQ_DATABASE,
  QUICK_HELP_QUESTIONS,
  searchHelpFaq,
  type HelpFaqItem,
} from '../data/helpKnowledgeBase';
import type {AppLanguage, ScreenId} from '../types/tumaini';

interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant' | 'notice';
  text: string;
  suggestions?: HelpFaqItem[];
}

interface HelpAssistantProps {
  language: AppLanguage;
  onNavigate: (screen: ScreenId) => void;
  externalOpenTrigger?: number;
  liftOnMobile?: boolean;
}

const WELCOME_MSG: AssistantMessage = {
  id: 'welcome',
  role: 'assistant',
  text: 'Bonjour et bienvenue sur TUMAINI ! Posez-moi n’importe quelle question en français, lingala, swahili, tshiluba ou kikongo — je vous guide pas à pas.',
};

export function HelpAssistant({
  language,
  onNavigate,
  externalOpenTrigger = 0,
  liftOnMobile = false,
}: HelpAssistantProps) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'chat' | 'faq'>('chat');
  const [messages, setMessages] = useState<AssistantMessage[]>([WELCOME_MSG]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [faqQuery, setFaqQuery] = useState('');
  const [faqItems, setFaqItems] = useState<HelpFaqItem[]>(HELP_FAQ_DATABASE);
  const [quickQuestions, setQuickQuestions] = useState<string[]>(QUICK_HELP_QUESTIONS);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (externalOpenTrigger > 0) {
      setOpen(true);
    }
  }, [externalOpenTrigger]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    fetch('/api/help-faq')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: {items?: HelpFaqItem[]; quickQuestions?: string[]} | null) => {
        if (!active || !data) return;
        if (Array.isArray(data.items) && data.items.length > 0) {
          setFaqItems(data.items);
        }
        if (Array.isArray(data.quickQuestions) && data.quickQuestions.length > 0) {
          setQuickQuestions(data.quickQuestions);
        }
      })
      .catch(() => {
        // Offline mode uses bundled HELP_FAQ_DATABASE
      });
    return () => {
      active = false;
    };
  }, [open]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({behavior: 'smooth'});
  }, [messages, busy, tab]);

  const filteredFaq = faqQuery.trim()
    ? searchHelpFaq(faqQuery, faqItems.length)
    : faqItems;

  async function askAssistant(questionText: string) {
    const clean = questionText.trim().slice(0, 500);
    if (!clean || busy) return;

    const userMsg: AssistantMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
    };
    const nextHistory = [...messages, userMsg]
      .filter((m) => m.role === 'user' || m.role === 'assistant')
      .slice(-6)
      .map((m) => ({role: m.role, text: m.text}));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setTab('chat');
    setBusy(true);

    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          question: clean,
          lang: language,
          history: nextHistory,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
        suggestions?: HelpFaqItem[];
      };

      if (!response.ok || !data.reply) {
        const localSuggestions =
          Array.isArray(data.suggestions) && data.suggestions.length > 0
            ? data.suggestions
            : searchHelpFaq(clean, 3);
        setMessages((prev) => [
          ...prev,
          {
            id: `n-${Date.now()}`,
            role: 'notice',
            text:
              data.error ||
              'Le serveur d’assistance est momentanément indisponible. Voici les réponses de notre base d’aide instantanée :',
            suggestions: localSuggestions,
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply!,
          suggestions:
            Array.isArray(data.suggestions) && data.suggestions.length > 0
              ? data.suggestions.slice(0, 2)
              : undefined,
        },
      ]);
    } catch {
      const offlineSuggestions = searchHelpFaq(clean, 3);
      setMessages((prev) => [
        ...prev,
        {
          id: `n-${Date.now()}`,
          role: 'notice',
          text: 'Connexion interrompue. Voici les réponses disponibles immédiatement hors ligne :',
          suggestions: offlineSuggestions,
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  function handleNavigateFromHelp(screen: ScreenId) {
    setOpen(false);
    onNavigate(screen);
  }

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Ouvrir l’assistant d’aide TUMAINI"
          className={`fixed right-4 z-40 inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#10243E] px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#10243E]/25 ring-2 ring-white/80 transition hover:bg-[#193458] active:scale-95 lg:right-6 lg:bottom-6 ${
            liftOnMobile ? 'bottom-36' : 'bottom-20'
          }`}
        >
          <HelpCircle size={19} className="text-[#FFB800]" />
          <span>Aide</span>
        </button>
      )}

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-end sm:justify-end sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Assistant et guide d’aide TUMAINI"
          onClick={() => setOpen(false)}
        >
          <div
            className="flex h-[84vh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:h-[600px] sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <header className="flex items-center justify-between gap-3 bg-gradient-to-r from-[#0B7A3E] to-[#10243E] px-5 py-4 text-white">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/15">
                  <HelpCircle size={22} className="text-[#FFB800]" />
                </span>
                <div>
                  <h2 className="font-display text-base font-extrabold">
                    Assistant TUMAINI
                  </h2>
                  <p className="text-[11px] text-white/85">
                    Aide instantanée · 24h/24 pour tous les utilisateurs
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Fermer l’aide"
                onClick={() => setOpen(false)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
              >
                <X size={18} />
              </button>
            </header>

            {/* Tabs */}
            <div className="grid grid-cols-2 border-b border-slate-100 bg-white p-1.5">
              <button
                type="button"
                onClick={() => setTab('chat')}
                className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition ${
                  tab === 'chat'
                    ? 'bg-[#EEF9F3] text-[#0B7A3E]'
                    : 'text-slate-600 hover:text-[#10243E]'
                }`}
              >
                <MessageSquareText size={15} />
                Poser une question
              </button>
              <button
                type="button"
                onClick={() => setTab('faq')}
                className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition ${
                  tab === 'faq'
                    ? 'bg-[#EEF9F3] text-[#0B7A3E]'
                    : 'text-slate-600 hover:text-[#10243E]'
                }`}
              >
                <BookOpen size={15} />
                Guides rapides
              </button>
            </div>

            {tab === 'chat' ? (
              <>
                <div className="flex-1 space-y-3 overflow-y-auto bg-[#F4F7F5] p-4">
                  {/* Quick beginner questions */}
                  {messages.length <= 1 && (
                    <div className="space-y-2 pb-1">
                      <p className="text-[11px] font-bold tracking-wide text-slate-500 uppercase">
                        Questions fréquentes
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {quickQuestions.map((q) => (
                          <button
                            key={q}
                            type="button"
                            onClick={() => void askAssistant(q)}
                            className="rounded-xl border border-[#0B7A3E]/20 bg-white px-3 py-1.5 text-left text-xs font-semibold text-[#10243E] transition hover:border-[#0B7A3E] hover:bg-[#EEF9F3]"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${
                        msg.role === 'user' ? 'items-end' : 'items-start'
                      }`}
                    >
                      <div
                        className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-xs ${
                          msg.role === 'user'
                            ? 'rounded-br-md bg-[#0B7A3E] text-white'
                            : msg.role === 'notice'
                              ? 'rounded-bl-md border border-amber-200 bg-amber-50 text-amber-950'
                              : 'rounded-bl-md bg-white text-[#10243E]'
                        }`}
                      >
                        <p className="whitespace-pre-line">{msg.text}</p>
                      </div>

                      {msg.suggestions && msg.suggestions.length > 0 && (
                        <div className="mt-2 w-full max-w-[92%] space-y-2">
                          {msg.suggestions.map((item) => (
                            <div
                              key={item.id}
                              className="rounded-2xl border border-slate-200 bg-white p-3 text-xs shadow-xs"
                            >
                              <p className="font-bold text-[#10243E]">{item.question}</p>
                              <p className="mt-1 leading-relaxed text-slate-600">{item.answer}</p>
                              {item.actionScreen && item.actionLabel && (
                                <button
                                  type="button"
                                  onClick={() => handleNavigateFromHelp(item.actionScreen!)}
                                  className="mt-2 inline-flex items-center gap-1 font-bold text-[#0B7A3E] hover:underline"
                                >
                                  {item.actionLabel}
                                  <ArrowRight size={13} />
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}

                  {busy && (
                    <div className="flex w-fit items-center gap-2 rounded-2xl bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-600 shadow-xs">
                      <Loader2 size={15} className="animate-spin text-[#0B7A3E]" />
                      Analyse de votre question en cours...
                    </div>
                  )}
                  <div ref={scrollEndRef} />
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void askAssistant(input);
                  }}
                  className="flex items-center gap-2 border-t border-slate-100 bg-white p-3"
                >
                  <input
                    type="text"
                    maxLength={500}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Posez votre question..."
                    className="min-h-[44px] flex-1 rounded-xl bg-[#F4F7F5] px-3.5 text-sm text-[#10243E] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B7A3E]/30"
                  />
                  <button
                    type="submit"
                    disabled={busy || !input.trim()}
                    aria-label="Envoyer la question"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0B7A3E] text-white transition hover:bg-[#096432] disabled:opacity-45"
                  >
                    <Send size={18} />
                  </button>
                </form>
              </>
            ) : (
              <div className="flex flex-1 flex-col overflow-hidden bg-[#F4F7F5]">
                <div className="border-b border-slate-200/70 bg-white p-3">
                  <div className="relative">
                    <Search
                      size={16}
                      className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="search"
                      value={faqQuery}
                      onChange={(e) => setFaqQuery(e.target.value)}
                      placeholder="Rechercher dans le guide..."
                      className="min-h-[42px] w-full rounded-xl bg-[#F4F7F5] pr-3 pl-9 text-sm text-[#10243E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B7A3E]/30"
                    />
                  </div>
                </div>
                <div className="flex-1 space-y-2.5 overflow-y-auto p-3.5">
                  {filteredFaq.length === 0 ? (
                    <div className="rounded-2xl bg-white p-4 text-center text-xs text-slate-600">
                      Aucun guide trouvé pour « {faqQuery} ». Posez votre question dans l’onglet{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setTab('chat');
                          setInput(faqQuery);
                        }}
                        className="font-bold text-[#0B7A3E] underline"
                      >
                        Poser une question
                      </button>
                      .
                    </div>
                  ) : (
                    filteredFaq.map((item) => (
                      <article
                        key={item.id}
                        className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs"
                      >
                        <p className="text-[10px] font-bold tracking-wide text-[#0B7A3E] uppercase">
                          {item.category}
                        </p>
                        <h3 className="mt-1 font-display text-sm font-extrabold text-[#10243E]">
                          {item.question}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                          {item.answer}
                        </p>
                        {item.actionScreen && item.actionLabel && (
                          <button
                            type="button"
                            onClick={() => handleNavigateFromHelp(item.actionScreen!)}
                            className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-[#0B7A3E] hover:underline"
                          >
                            {item.actionLabel}
                            <ArrowRight size={13} />
                          </button>
                        )}
                      </article>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
