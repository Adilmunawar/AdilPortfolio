/**
 * Server-rendered article body. Prose, tables and inline code are static HTML; fenced blocks hand off to small
 * client islands: ```figure (animated article figure), ```mermaid (diagram, library loaded near the viewport)
 * and any other language (highlighted code with a copy button).
 */
import { Children, isValidElement, type ReactElement, type ReactNode } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArticleFigure } from '@/components/covers/ArticleFigure';
import CodeBlock from './CodeBlock';
import Mermaid from './Mermaid';
import { slugger } from './data';

const textOf = (node: ReactNode): string =>
  Children.toArray(node).map((c) => (typeof c === 'string' || typeof c === 'number' ? String(c) : isValidElement(c) ? textOf((c.props as { children?: ReactNode }).children) : '')).join('');

const base: Components = {
  pre({ children }) {
    const el = Children.toArray(children)[0] as ReactElement<{ className?: string; children?: ReactNode }> | undefined;
    const cls = (isValidElement(el) && el.props.className) || '';
    const lang = /language-([\w-]+)/.exec(cls)?.[1] ?? 'text';
    const code = textOf(isValidElement(el) ? el.props.children : children).replace(/\n$/, '');
    if (lang === 'figure') return <ArticleFigure source={code} />;
    if (lang === 'mermaid') return <Mermaid chart={code} />;
    return <CodeBlock lang={lang} code={code} />;
  },
  code({ children, className }) {
    return <code className={className ? `ic ${className}` : 'ic'}>{children}</code>;
  },
  table({ children }) {
    return <div className="rd-table"><table>{children}</table></div>;
  },
  a({ href, children }) {
    const external = !!href && /^https?:\/\//.test(href);
    return <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{children}</a>;
  },
};

/**
 * Headings get ids from the same slugger as `headingsOf` (data.ts), in document order, so the "On this page"
 * links and the reader's active-section tracking line up. A fresh slugger per render keeps ids stable.
 */
function withHeadingIds(): Components {
  const slug = slugger();
  return {
    ...base,
    h2: ({ children }) => <h2 id={slug(textOf(children))}>{children}</h2>,
    h3: ({ children }) => <h3 id={slug(textOf(children))}>{children}</h3>,
    h4: ({ children }) => <h4 id={slug(textOf(children))}>{children}</h4>,
  };
}

export default function Markdown({ source }: { source: string }) {
  return (
    <div className="rd-body">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={withHeadingIds()}>{source}</ReactMarkdown>
    </div>
  );
}
