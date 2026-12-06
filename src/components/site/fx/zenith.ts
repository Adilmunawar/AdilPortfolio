/**
 * Ask Zenith console: hands every question to the real assistant (ZenithAssistant in the layout) through
 * window events, so the chat dialog, framer-motion and the markdown renderer load only on interaction.
 */
import { $ } from './util';

const OPEN = 'zenith:open', PRELOAD = 'zenith:preload', RESET = 'zenith:reset';

export default function zenith(root: HTMLElement) {
  const box = $('#zconsole', root), form = $<HTMLFormElement>('#cform', root), input = $<HTMLInputElement>('#zq', root);
  if (!box || !form || !input) return;

  const ask = (question?: string) => window.dispatchEvent(new CustomEvent(OPEN, { detail: { question } }));
  let warmed = false;
  const warm = () => { if (!warmed) { warmed = true; window.dispatchEvent(new Event(PRELOAD)); } };

  const onClick = (e: Event) => {
    const t = e.target as Element;
    const sug = t.closest<HTMLButtonElement>('.sug');
    if (sug) { ask(sug.dataset.q); return; }
    if (t.closest('#zreset')) { input.value = ''; window.dispatchEvent(new Event(RESET)); }
  };
  const onSubmit = (e: Event) => {
    e.preventDefault();
    const v = input.value.trim();
    input.value = '';
    ask(v || undefined);
  };

  box.addEventListener('click', onClick);
  box.addEventListener('pointerenter', warm, { passive: true });
  box.addEventListener('focusin', warm);
  form.addEventListener('submit', onSubmit);
  return () => {
    box.removeEventListener('click', onClick);
    box.removeEventListener('pointerenter', warm);
    box.removeEventListener('focusin', warm);
    form.removeEventListener('submit', onSubmit);
  };
}
