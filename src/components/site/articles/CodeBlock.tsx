'use client';
/** Fenced code in the white reader: light Prism theme, language label and a copy button. Only article routes load it. */
import { useEffect, useRef, useState } from 'react';
import oneLight from 'react-syntax-highlighter/dist/esm/styles/prism/one-light';
import { SyntaxHighlighter } from '@/lib/syntax-highlighter';

export default function CodeBlock({ lang, code }: { lang: string; code: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);
  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, []);

  const copy = () => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="rd-code">
      <div className="rd-code-bar">
        <span className="mono">{lang}</span>
        <button type="button" onClick={copy} aria-label={copied ? 'Code copied' : 'Copy code'} aria-live="polite">
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <SyntaxHighlighter
        style={oneLight}
        language={lang}
        PreTag="div"
        customStyle={{ margin: 0, padding: '16px 18px', background: 'transparent', fontSize: '13px', lineHeight: 1.6 }}
        codeTagProps={{ style: { fontFamily: 'var(--font-mono, ui-monospace, monospace)', background: 'transparent' } }}
        wrapLongLines
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
}
