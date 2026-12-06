/** Contact: copy-email button, and the magnetic email button on fine pointers (transform only). */
import { $, fine, reduced } from './util';

export default function contact(root: HTMLElement) {
  const offs: (() => void)[] = [];

  const cm = $<HTMLButtonElement>('#copymail', root);
  if (cm) {
    const email = cm.dataset.email ?? '';
    let t = 0;
    const copy = async () => {
      try { await navigator.clipboard.writeText(email); cm.textContent = 'Email copied'; } catch { cm.textContent = email; }
      window.clearTimeout(t);
      t = window.setTimeout(() => { cm.textContent = 'Copy email'; }, 1800);
    };
    cm.addEventListener('click', copy);
    offs.push(() => { cm.removeEventListener('click', copy); window.clearTimeout(t); });
  }

  const mag = $('#mag', root), inner = mag ? $('span', mag) : null;
  if (mag && inner && fine() && !reduced()) {
    const move = (e: PointerEvent) => {
      const r = mag.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      mag.style.transform = `translate3d(${dx * 0.18}px,${dy * 0.28}px,0)`;
      inner.style.transform = `translate3d(${dx * 0.08}px,${dy * 0.1}px,0)`;
    };
    let t = 0;
    const leave = () => {
      mag.style.transition = 'transform .6s cubic-bezier(.22,.8,.2,1),background-color .2s';
      mag.style.transform = ''; inner.style.transform = '';
      window.clearTimeout(t);
      t = window.setTimeout(() => { mag.style.transition = ''; }, 600);
    };
    mag.addEventListener('pointermove', move, { passive: true });
    mag.addEventListener('pointerleave', leave);
    offs.push(() => { mag.removeEventListener('pointermove', move); mag.removeEventListener('pointerleave', leave); window.clearTimeout(t); });
  }
  return () => offs.forEach((f) => f());
}
