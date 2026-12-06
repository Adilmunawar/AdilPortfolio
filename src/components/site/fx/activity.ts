/**
 * Live activity: the panels are complete server HTML and animate off core's .in class. This only adds a
 * readout: hovering or focusing the heatmap shows the day under the pointer in the legend.
 */
import { $ } from './util';

export default function activity(root: HTMLElement) {
  const heat = $('#heat', root), out = $('#spark-peak', root);
  if (!heat || !out) return;
  const idle = out.textContent ?? '';
  const over = (e: Event) => {
    const t = (e.target as Element).closest('i');
    const label = t?.getAttribute('title');
    out.textContent = label ? `${label.replace(/^1 on/, '1 contribution on').replace(/^(\d+) on/, '$1 contributions on')}` : idle;
  };
  const leave = () => { out.textContent = idle; };
  heat.addEventListener('pointerover', over, { passive: true });
  heat.addEventListener('pointerleave', leave);
  return () => { heat.removeEventListener('pointerover', over); heat.removeEventListener('pointerleave', leave); };
}
