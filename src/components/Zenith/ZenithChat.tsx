'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, User, Volume2, VolumeX, Mail, MessageCircle, RotateCcw } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { cn } from '@/lib/utils';
import { ZENITH_SUGGESTIONS } from './suggestions';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface ZenithChatProps {
  isOpen: boolean;
  onClose: () => void;
  /** A question asked from the #zenith console; a new id sends it, even when the same text is asked twice. */
  initialQuestion?: { text: string; id: number } | null;
}

const SPEECH_KEY = 'zenith-speech';
const WHATSAPP_URL = 'https://wa.me/923244965220';
const EMAIL_URL = 'mailto:adilmunawarx@gmail.com';

const SUGGESTIONS = ZENITH_SUGGESTIONS;

const ERROR_COPY: Record<string, string> = {
  rate_limited: 'You have sent a lot of messages in a short time. Please wait a few minutes, or reach Adil directly.',
  assistant_offline: 'Zenith is offline right now. Reach Adil directly and he will get back to you.',
  upstream: 'Zenith could not reach its brain just now. Try again in a moment, or reach Adil directly.',
};

const readSpeechPref = () => {
  try {
    return localStorage.getItem(SPEECH_KEY) === 'on';
  } catch {
    return false;
  }
};

const isTouchDevice = () =>
  typeof window !== 'undefined' && window.matchMedia('(hover: none), (pointer: coarse)').matches;

const stopSpeech = () => {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
};

export const ZenithChat = ({ isOpen, onClose, initialQuestion }: ZenithChatProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [speechOn, setSpeechOn] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastHistoryRef = useRef<Message[]>([]);
  const speechOnRef = useRef(false);
  const busy = isLoading || isStreaming;

  useEffect(() => {
    const pref = readSpeechPref();
    setSpeechOn(pref);
    speechOnRef.current = pref;
  }, []);

  const speak = (text: string) => {
    if (!('speechSynthesis' in window) || isTouchDevice()) return;
    stopSpeech();
    const clean = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1').replace(/[*_#`>]/g, '');
    const utterance = new SpeechSynthesisUtterance(clean);
    const voices = window.speechSynthesis.getVoices();
    const voice =
      voices.find(v => v.lang.startsWith('en') && v.name.toLowerCase().includes('female')) ||
      voices.find(v => v.lang.startsWith('en'));
    if (voice) utterance.voice = voice;
    window.speechSynthesis.speak(utterance);
  };

  const toggleSpeech = () => {
    const next = !speechOn;
    setSpeechOn(next);
    speechOnRef.current = next;
    if (!next) stopSpeech();
    try {
      localStorage.setItem(SPEECH_KEY, next ? 'on' : 'off');
    } catch {}
  };

  const streamResponse = useCallback(async (history: Message[]) => {
    lastHistoryRef.current = history;
    setError(null);
    setIsLoading(true);
    let appended = false;
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
      });

      if (!response.ok) {
        let code = 'upstream';
        try {
          const data = await response.json();
          if (typeof data?.error === 'string') code = data.error;
        } catch {}
        throw new Error(code);
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('upstream');

      setIsLoading(false);
      setIsStreaming(true);
      setMessages(prev => [...prev, { role: 'assistant', content: '' }]);
      appended = true;

      const decoder = new TextDecoder();
      let full = '';
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
        const snapshot = full;
        setMessages(prev => {
          const next = [...prev];
          next[next.length - 1] = { role: 'assistant', content: snapshot };
          return next;
        });
      }

      if (!full.trim()) throw new Error('upstream');
      if (speechOnRef.current) speak(full);
    } catch (err) {
      if (appended) {
        setMessages(prev => {
          const last = prev[prev.length - 1];
          return last?.role === 'assistant' && !last.content.trim() ? prev.slice(0, -1) : prev;
        });
      }
      const code = err instanceof Error ? err.message : 'upstream';
      setError(ERROR_COPY[code] ? code : 'upstream');
    } finally {
      setIsLoading(false);
      setIsStreaming(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sendMessage = async (text: string) => {
    const content = text.trim();
    if (!content || busy) return;
    stopSpeech();
    const history = [...messages, { role: 'user' as const, content }];
    setMessages(history);
    setInput('');
    await streamResponse(history);
  };

  const retry = () => {
    if (busy) return;
    streamResponse(lastHistoryRef.current);
  };

  // A console question goes straight in; otherwise an empty chat opens with the streamed greeting.
  const askedRef = useRef<number | null>(null);
  useEffect(() => {
    if (!isOpen) return;
    if (initialQuestion && askedRef.current !== initialQuestion.id) {
      askedRef.current = initialQuestion.id;
      if (!busy) { sendMessage(initialQuestion.text); return; }
    }
    if (messages.length === 0 && !busy && !error) streamResponse([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialQuestion?.id]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isLoading, error]);

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    if (!isTouchDevice()) inputRef.current?.focus();
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      stopSpeech();
    };
  }, [isOpen, onClose]);

  const showSuggestions = messages.length === 1 && messages[0].role === 'assistant' && !busy && !error;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-[rgba(8,14,28,.72)] sm:p-4"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Chat with Zenith"
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            className="relative flex flex-col w-full h-[100dvh] sm:h-[640px] sm:max-h-[85vh] sm:max-w-2xl rounded-none sm:rounded-[20px] border-0 bg-white text-[#0B1426] shadow-[0_60px_120px_-60px_rgba(0,0,0,.6)] overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center gap-3 px-4 sm:px-5 py-3 border-b border-[rgba(11,20,38,.08)] bg-white pt-[max(0.75rem,env(safe-area-inset-top))]">
              <span aria-hidden="true" className="w-[34px] h-[34px] rounded-full flex-shrink-0 bg-[radial-gradient(circle_at_35%_30%,#9DBBFF_0%,#1F5EFF_45%,#0B2A7A_100%)] shadow-[0_0_0_4px_#E8F0FF]" />
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-semibold text-[#0B1426] leading-tight">Zenith</p>
                <p className="text-xs text-[#5B6678] leading-tight truncate">Answers from this portfolio, with sources</p>
              </div>
              <button
                type="button"
                onClick={toggleSpeech}
                aria-pressed={speechOn}
                aria-label={speechOn ? 'Turn voice off' : 'Turn voice on'}
                title={speechOn ? 'Voice on' : 'Voice off'}
                className={cn(
                  'w-11 h-11 flex items-center justify-center rounded-full transition-colors',
                  speechOn ? 'text-[#1F5EFF] bg-[#E8F0FF] hover:bg-[#DCE7FF]' : 'text-[#8A93A3] hover:text-[#0B1426] hover:bg-[#F3F6FB]'
                )}
              >
                {speechOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close chat"
                className="w-11 h-11 flex items-center justify-center text-[#5B6678] hover:text-[#0B1426] hover:bg-[#F3F6FB] rounded-full transition-colors"
              >
                <X size={22} />
              </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-4 custom-scrollbar bg-white">
              <AnimatePresence initial={false}>
                {messages.map((msg, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: 'easeOut' }}
                    className={cn('flex gap-2.5', msg.role === 'user' ? 'flex-row-reverse' : 'flex-row')}
                  >
                    <div
                      className={cn(
                        'w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center overflow-hidden',
                        msg.role === 'user' ? 'bg-[#0B1426] text-white' : 'bg-[radial-gradient(circle_at_35%_30%,#9DBBFF_0%,#1F5EFF_45%,#0B2A7A_100%)]'
                      )}
                    >
                      {msg.role === 'user' ? <User size={16} /> : null}
                    </div>
                    <div
                      className={cn(
                        'max-w-[85%] rounded-2xl px-4 py-2.5 text-[14.5px] leading-relaxed break-words',
                        msg.role === 'user'
                          ? 'bg-[#1F5EFF] text-white rounded-br-[4px]'
                          : 'bg-[#F3F6FB] text-[#0B1426] rounded-bl-[4px]'
                      )}
                    >
                      <ReactMarkdown className={cn('prose prose-sm max-w-none prose-p:my-1 prose-ul:my-1 prose-li:my-0 [overflow-wrap:anywhere]', msg.role === 'user' ? 'prose-invert prose-a:text-white' : 'prose-a:text-[#1F5EFF] prose-a:font-medium')}>
                        {msg.content || ' '}
                      </ReactMarkdown>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {isLoading && (
                <div className="flex items-center gap-1 text-[#5B6678] text-xs ml-11 font-medium tracking-wide">
                  <span>Zenith is thinking</span>
                  {[0, 0.2, 0.4].map(delay => (
                    <motion.span
                      key={delay}
                      animate={{ opacity: [0, 1, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut', delay }}
                    >
                      .
                    </motion.span>
                  ))}
                </div>
              )}

              {showSuggestions && (
                <div className="flex flex-wrap gap-2 sm:ml-11">
                  {SUGGESTIONS.map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => sendMessage(s)}
                      className="min-h-[44px] px-4 py-2 rounded-xl border border-[rgba(11,20,38,.14)] bg-white text-[#0B1426] text-sm font-medium text-left hover:border-[#1F5EFF] hover:bg-[#F5F8FF] transition-colors"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl border border-[#F5D48A] bg-[#FFF8E6] p-4 text-sm text-[#0B1426]"
                >
                  <p className="font-semibold mb-1">Zenith could not answer. Reach Adil directly.</p>
                  <p className="text-[#5B6678] mb-3">{ERROR_COPY[error]}</p>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-full bg-[#128C4A] hover:bg-[#0F7A40] text-white font-medium transition-colors"
                    >
                      <MessageCircle size={16} /> WhatsApp
                    </a>
                    <a
                      href={EMAIL_URL}
                      className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-full bg-[#1F5EFF] hover:bg-[#1A50DB] text-white font-medium transition-colors"
                    >
                      <Mail size={16} /> Email
                    </a>
                    <button
                      type="button"
                      onClick={retry}
                      disabled={busy}
                      className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-full border border-[rgba(11,20,38,.16)] text-[#0B1426] hover:border-[#0B1426] disabled:opacity-50 transition-colors"
                    >
                      <RotateCcw size={16} /> Retry
                    </button>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Input bar */}
            <div className="sticky bottom-0 border-t border-[rgba(11,20,38,.08)] bg-white px-3 sm:px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              <form
                onSubmit={e => {
                  e.preventDefault();
                  sendMessage(input);
                }}
                className="flex items-center gap-2 bg-[#F6F8FB] border border-[rgba(11,20,38,.14)] rounded-xl p-1.5 pl-3 focus-within:border-[#1F5EFF] focus-within:bg-white transition-colors"
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  placeholder="Ask about NovaScope, LAMIS, QGIS MCP..."
                  aria-label="Message Zenith"
                  autoComplete="off"
                  enterKeyHint="send"
                  maxLength={2000}
                  className="flex-1 min-w-0 bg-transparent border-none outline-none text-[#0B1426] text-[16px] placeholder:text-[#8A93A3] py-2"
                />
                <motion.button
                  type="submit"
                  disabled={!input.trim() || busy}
                  aria-label="Send"
                  whileTap={{ scale: 0.92 }}
                  className="w-11 h-11 flex-shrink-0 flex items-center justify-center bg-[#1F5EFF] hover:bg-[#1A50DB] text-white rounded-[10px] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Send size={18} />
                </motion.button>
              </form>
              <p className="text-[11px] text-center text-[#8A93A3] mt-2">Zenith answers from this portfolio. For hiring, email or WhatsApp Adil.</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
