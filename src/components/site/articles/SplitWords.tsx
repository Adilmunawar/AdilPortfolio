import { Fragment, type CSSProperties } from 'react';

/**
 * Server-rendered word masks for a page title: each word rises out of its own clip with a staggered `--i`
 * (reader-motion.css). Pure CSS, so it plays before hydration and without JavaScript; spaces stay real text between the masks (a space inside an inline-block would be trimmed),
 * so wrapping, selection and screen readers see the title unchanged.
 */
export default function SplitWords({ text }: { text: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="rw" style={{ '--i': i } as CSSProperties}><span>{w}</span></span>
          {i < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </>
  );
}
