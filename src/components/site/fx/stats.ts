/** Scale band: the satellite ground track runs only while visible; the backdrop drifts with scroll (transform only). */
import { $, onScrollFrame, onVisible, reduced } from './util';

export default function stats(root: HTMLElement) {
  const bg = $('#band-bg', root);
  const track = $('#gtrack', root) as SVGSVGElement | null;
  const offs: (() => void)[] = [];
  if (track?.pauseAnimations) {
    track.pauseAnimations();
    if (!reduced()) offs.push(onVisible(root, (v) => (v ? track.unpauseAnimations() : track.pauseAnimations())));
  }
  if (bg && !reduced()) {
    offs.push(onScrollFrame(() => {
      const r = root.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) bg.style.transform = `translate3d(0,${(r.top * -0.12).toFixed(1)}px,0)`;
    }));
  }
  return () => offs.forEach((f) => f());
}
