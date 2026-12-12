/**
 * Live activity: the panels are complete server HTML and animate off core's .in class (diagonal heatmap cascade,
 * sparkline wipe, ring and bars; CSS in motion-home-a.css). This adds a readout, hovering or focusing the heatmap
 * shows the day under the pointer in the legend, and pauses the peak-week ping while the section is off screen.
 */
import { $, onVisible } from './util';

export default function activity(root: HTMLElement) {
  const offs: (() => void)[] = [];
  root.classList.add('paused');
  offs.push(onVisible(root, (v) => root.classList.toggle('paused', !v)));

  const heat = $('#heat', root), out = $('#spark-peak', root);
  if (heat && out) {
    const idle = out.textContent ?? '';
    const over = (e: Event) => {
      const t = (e.target as Element).closest('i');
      const label = t?.getAttribute('title');
      out.textContent = label ? `${label.replace(/^1 on/, '1 contribution on').replace(/^(\d+) on/, '$1 contributions on')}` : idle;
    };
    const leave = () => { out.textContent = idle; };
    heat.addEventListener('pointerover', over, { passive: true });
    heat.addEventListener('pointerleave', leave);
    offs.push(() => { heat.removeEventListener('pointerover', over); heat.removeEventListener('pointerleave', leave); });
  }
  return () => offs.forEach((f) => f());
}
