/* eslint-disable @next/next/no-img-element -- SVG badges are vector already; next/image would only proxy them */
import Image from 'next/image';
import { BADGE_DIR } from '@/content/badges';

/** A badge image: raster files through next/image (sized to the tile), SVG files as a plain lazy <img>. */
export default function BadgeImg({ file, size }: { file: string; size: number }) {
  const src = BADGE_DIR + file;
  if (file.endsWith('.svg')) return <img src={src} alt="" width={size} height={size} loading="lazy" decoding="async" />;
  return <Image src={src} alt="" width={size} height={size} sizes={`${size}px`} loading="lazy" />;
}
