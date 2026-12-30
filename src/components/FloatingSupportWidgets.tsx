import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  ChevronLeft,
  MoonStar,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { useSite } from '../context/SiteContext.tsx';
import { apiRequest } from '../lib/api.ts';
import { FAQ_ITEMS } from '../data/faqs.ts';
import { CqrnLogo } from './CqrnBrand.tsx';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

const STARTER_PROMPTS = [
  'What is CQRN and when was it founded?',
  'How do I register online as a candidate?',
  'What are CQRN’s three core service areas?',
  'How can I donate or support CQRN?',
];

function buildWhatsAppHref(rawNumber: string): string | null {
  const firstEntry = rawNumber.split(/[,;\n]/)[0] || '';
  const digits = firstEntry.replace(/[^\d]/g, '');
  if (digits.length < 7) return null;
  const text = encodeURIComponent(
    'Assalamu Alaikum, I am reaching out regarding the Centre for Qur’anic Reciters, Nigeria (CQRN).',
  );
  return `https://wa.me/${digits}?text=${text}`;
}

export function FloatingSupportWidgets() {
  const { site } = useSite();
  const settings = site?.settings;
  const whatsappHref = buildWhatsAppHref(settings?.contact?.whatsappNumber || '');

  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState<'chat' | 'faqs'>('chat');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen && view === 'chat') {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading, isOpen, view]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && view === 'chat') {
      window.setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [isOpen, view]);

  async function sendQuestion(rawText: string) {
    const trimmed = rawText.trim();
    if (!trimmed || loading) return;

    setView('chat');
    setErrorMsg(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const nextHistory = messages.slice(-8).map((m) => ({
      role: m.role,
      text: m.text,
    }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await apiRequest<{ reply: string }>('/api/assistant', {
        method: 'POST',
        body: JSON.stringify({
          message: trimmed,
          history: nextHistory,
        }),
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          role: 'model',
          text: res.reply,
        },
      ]);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to reach the AI Assistant right now. You can browse all 20 FAQs below.',
      );
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void sendQuestion(input);
  }

  function handleReset() {
    setMessages([]);
    setErrorMsg(null);
    setView('chat');
  }

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3 sm:right-5 sm:bottom-5 no-print">
      {/* AI Assistant Chat Drawer */}
      {isOpen ? (
        <section
          role="dialog"
          aria-label="CQRN AI Assistant"
          className="animate-cqrn-pop flex h-[520px] max-h-[calc(100vh-140px)] w-[calc(100vw-2rem)] max-w-[380px] flex-col overflow-hidden rounded-2xl border border-[#0756A5]/20 bg-white shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 bg-[#07346B] px-4 py-3 text-white">
            <div className="flex min-w-0 items-center gap-2.5">
              <CqrnLogo logoUrl={settings?.logoMediaUrl} sizeClass="h-9 w-9 shrink-0" />
              <div className="min-w-0">
                <h2 className="truncate font-display text-sm font-bold leading-tight">
                  CQRN Islamic AI Assistant
                </h2>
                <p
                  dir="rtl"
                  lang="ar"
                  className="truncate font-arabic text-[11px] leading-[1.7] text-[#EAF4FF]/85 text-left"
                >
                  مَرْكَزُ حُفَّاظِ الْقُرْآنِ فِي نِيجِيرِيَا
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {messages.length > 0 || view === 'faqs' ? (
                <button
                  type="button"
                  onClick={handleReset}
                  title="New conversation"
                  aria-label="New conversation"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white/85 transition-colors hover:bg-white/15 hover:text-white"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close AI Assistant"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white/85 transition-colors hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Sub-navigation bar */}
          <div className="flex items-center justify-between border-b border-[#0756A5]/12 bg-[#F7FAFD] px-3 py-2 text-xs">
            {view === 'faqs' ? (
              <button
                type="button"
                onClick={() => setView('chat')}
                className="inline-flex items-center gap-1 font-semibold text-[#0756A5] hover:text-[#07346B]"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Back to Chat
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setView('faqs')}
                className="inline-flex items-center gap-1.5 font-semibold text-[#0756A5] hover:text-[#07346B]"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Browse 20 FAQs
              </button>
            )}
            <Link
              to="/contact"
              onClick={() => setIsOpen(false)}
              className="font-medium text-[#687586] hover:text-[#07346B]"
            >
              Contact Form
            </Link>
          </div>

          {/* Body */}
          {view === 'faqs' ? (
            <div className="flex-1 overflow-y-auto p-3 space-y-2 bg-[#F7FAFD]/60">
              <p className="px-1 text-[11px] font-medium text-[#687586]">
                Tap any question below to ask the assistant immediately:
              </p>
              {FAQ_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => void sendQuestion(item.question)}
                  className="w-full rounded-xl border border-[#0756A5]/12 bg-white px-3.5 py-2.5 text-left transition-colors hover:border-[#0756A5]/35 hover:bg-[#EAF4FF]/40"
                >
                  <span className="font-mono text-[10px] font-medium text-[#0756A5] tabular-nums">
                    {String(item.id).padStart(2, '0')} · {item.category}
                  </span>
                  <span className="mt-0.5 block text-xs font-semibold text-[#07346B] leading-snug">
                    {item.question}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F7FAFD]/60">
              {messages.length === 0 ? (
                <div className="space-y-4">
                  <div className="rounded-xl border border-[#0756A5]/12 bg-white p-3.5 text-sm leading-relaxed text-[#202B3C]">
                    <p className="font-display font-bold text-[#07346B]">
                      Assalamu Alaikum!
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#687586]">
                      Ask me anything about CQRN, our 20 FAQs, Tsangaya reform, candidate registration, Board of Trustees, offices, or donations (English or Arabic).
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <p className="px-1 text-[11px] font-semibold text-[#687586]">
                      Quick questions
                    </p>
                    {STARTER_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => void sendQuestion(prompt)}
                        className="block w-full rounded-lg border border-[#0756A5]/15 bg-white px-3 py-2 text-left text-xs font-medium text-[#07346B] transition-colors hover:border-[#0756A5]/40 hover:bg-[#EAF4FF]"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      dir="auto"
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap ${
                        msg.role === 'user'
                          ? 'rounded-br-sm bg-[#0756A5] text-white'
                          : 'rounded-bl-sm border border-[#0756A5]/12 bg-white text-[#202B3C]'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))
              )}

              {loading ? (
                <div className="flex justify-start">
                  <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm border border-[#0756A5]/12 bg-white px-3.5 py-2.5 text-xs text-[#687586]">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#0756A5]" />
                    <span>Thinking...</span>
                  </div>
                </div>
              ) : null}

              {errorMsg ? (
                <div className="rounded-xl border border-[#DC2626]/25 bg-[#FEF2F2] p-3 text-xs text-[#991B1B]">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <div>
                      <p>{errorMsg}</p>
                      <button
                        type="button"
                        onClick={() => setView('faqs')}
                        className="mt-1.5 font-semibold underline hover:text-[#7F1D1D]"
                      >
                        Browse all 20 FAQs instead
                      </button>
                    </div>
                  </div>
                </div>
              ) : null}

              <div ref={endRef} />
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#0756A5]/12 bg-white p-3"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={1000}
              placeholder="Ask a question..."
              aria-label="Ask CQRN AI Assistant a question"
              disabled={loading}
              className="flex-1 rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm text-[#202B3C] placeholder:text-[#687586] focus:border-[#0756A5] focus:bg-white focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0756A5] text-white transition-colors hover:bg-[#07346B] disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      ) : null}

      {/* Floating Buttons Stack: Hover WhatsApp + Islamic AI Assistant Toggle */}
      <div className="flex flex-col items-end gap-3">
        {/* Hover WhatsApp Floating Button */}
        {whatsappHref ? (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with CQRN on WhatsApp"
            className="cqrn-pulse-ring group relative flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-[#25D366] shadow-lg ring-2 ring-white transition-transform duration-200 hover:scale-105 hover:bg-[#1EBE5D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
          >
            <span className="pointer-events-none absolute right-14 whitespace-nowrap rounded-lg bg-[#07346B] px-3 py-1.5 text-xs font-semibold text-white opacity-0 shadow-md transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
              Chat on WhatsApp
            </span>
            <svg viewBox="0 0 24 24" className="h-6 w-6 fill-white" aria-hidden="true">
              <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.59 5.95L0 24l6.33-1.66a11.9 11.9 0 0 0 5.73 1.46h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42Zm-8.46 18.3h-.01a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.75.98 1-3.66-.24-.38a9.86 9.86 0 0 1-1.51-5.23c0-5.46 4.44-9.9 9.91-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.88-9.9 9.88Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
            </svg>
          </a>
        ) : (
          <Link
            to="/contact"
            aria-label="WhatsApp and Contact CQRN"
            className="cqrn-pulse-ring group relative flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-[#25D366] shadow-lg ring-2 ring-white transition-transform duration-200 hover:scale-105 hover:bg-[#1EBE5D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
          >
            <span className="pointer-events-none absolute right-14 whitespace-nowrap rounded-lg bg-[#07346B] px-3 py-1.5 text-xs font-semibold text-white opacity-0 shadow-md transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
              WhatsApp · Contact CQRN
            </span>
            <svg viewBox="0 0 24 24" className="h-6 w-6 fill-white" aria-hidden="true">
              <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.59 5.95L0 24l6.33-1.66a11.9 11.9 0 0 0 5.73 1.46h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42Zm-8.46 18.3h-.01a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.75.98 1-3.66-.24-.38a9.86 9.86 0 0 1-1.51-5.23c0-5.46 4.44-9.9 9.91-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.88-9.9 9.88Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
            </svg>
          </Link>
        )}

        {/* Islamic Organization AI Assistant Toggle Button */}
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-label={isOpen ? 'Close CQRN Islamic AI Assistant' : 'Open CQRN Islamic AI Assistant'}
          className={`group relative flex h-13 w-13 items-center justify-center rounded-full bg-gradient-to-br from-[#0756A5] to-[#07346B] text-white shadow-xl ring-2 ring-[#D4AF37]/80 transition-all duration-200 hover:scale-105 hover:ring-[#D4AF37] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0756A5] ${
            !isOpen ? 'cqrn-pulse-ring [--pulse-color:#1684D8]' : ''
          }`}
        >
          {!isOpen ? (
            <span className="pointer-events-none absolute right-15 whitespace-nowrap rounded-lg bg-[#07346B] px-3 py-1.5 text-xs font-semibold text-white opacity-0 shadow-md transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
              CQRN Islamic AI Assistant
            </span>
          ) : null}
          {isOpen ? (
            <X className="h-5 w-5 text-white" />
          ) : (
            <span className="relative flex items-center justify-center text-white">
              <MoonStar className="h-6 w-6" strokeWidth={1.8} />
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
