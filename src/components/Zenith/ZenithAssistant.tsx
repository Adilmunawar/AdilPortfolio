'use client';
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { ZenithOrb } from './ZenithOrb';
import { ZENITH_OPEN_EVENT, ZENITH_PRELOAD_EVENT, ZENITH_RESET_EVENT, type ZenithOpenDetail } from './suggestions';

const loadChat = () => import('./ZenithChat');

const Opening = () => (
  <div className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-[80] pointer-events-none">
    <div className="flex items-center gap-3 rounded-full bg-[#0B1426] px-4 py-2.5 text-sm font-medium text-white shadow-[0_18px_40px_-18px_rgba(11,20,38,.6)]">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#7FA4FF] border-t-transparent" />
      Opening Zenith…
    </div>
  </div>
);

const ZenithChat = dynamic(() => loadChat().then((m) => m.ZenithChat), { ssr: false, loading: Opening });

/**
 * Site-wide assistant: the "Ask Zenith" launcher plus the chat dialog, which (with framer-motion and the
 * markdown renderer) loads only on intent: hover or focus on the launcher or the console, or a question. The #zenith console on the home page
 * opens it through a window event, optionally passing the first question.
 */
export default function ZenithAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [question, setQuestion] = useState<{ text: string; id: number } | null>(null);
  const [session, setSession] = useState(0);

  useEffect(() => {
    const onOpen = (e: Event) => {
      const q = (e as CustomEvent<ZenithOpenDetail>).detail?.question?.trim();
      if (q) setQuestion({ text: q.slice(0, 2000), id: Date.now() });
      setHasOpened(true);
      setIsOpen(true);
    };
    const onPreload = () => { loadChat(); };
    const onReset = () => { setQuestion(null); setSession((n) => n + 1); };
    window.addEventListener(ZENITH_OPEN_EVENT, onOpen);
    window.addEventListener(ZENITH_PRELOAD_EVENT, onPreload);
    window.addEventListener(ZENITH_RESET_EVENT, onReset);
    return () => {
      window.removeEventListener(ZENITH_OPEN_EVENT, onOpen);
      window.removeEventListener(ZENITH_PRELOAD_EVENT, onPreload);
      window.removeEventListener(ZENITH_RESET_EVENT, onReset);
    };
  }, []);

  const handleOpen = () => {
    setHasOpened(true);
    setIsOpen(true);
  };

  return (
    <>
      <ZenithOrb isOpen={isOpen} onClick={handleOpen} onIntent={() => { loadChat(); }} />
      {hasOpened && <ZenithChat key={session} isOpen={isOpen} onClose={() => setIsOpen(false)} initialQuestion={question} />}
    </>
  );
}
