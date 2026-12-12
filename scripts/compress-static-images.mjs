// One-time (re-runnable) compression of static images, so the site can serve files as they are with
// `images.unoptimized` and spend none of Vercel's Image Optimization quota.
//   node scripts/compress-static-images.mjs
// Certificates: PNG/JPEG -> WebP, at most 900 px wide. Heavy badge SVGs (embedded raster art) -> 176 px WebP.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = [];

const certDir = path.join(root, 'public/certifications');
for (const f of fs.readdirSync(certDir)) {
  if (!/\.(png|jpe?g)$/i.test(f)) continue;
  const src = path.join(certDir, f);
  const dst = path.join(certDir, f.replace(/\.(png|jpe?g)$/i, '.webp'));
  await sharp(src).resize({ width: 900, withoutEnlargement: true }).webp({ quality: 82 }).toFile(dst);
  out.push([f, fs.statSync(src).size, path.basename(dst), fs.statSync(dst).size]);
}

const badgeDir = path.join(root, 'public/p/home/badges');
for (const f of fs.readdirSync(badgeDir)) {
  const src = path.join(badgeDir, f);
  if (!f.endsWith('.svg') || fs.statSync(src).size < 40_000) continue;
  const dst = src.replace(/\.svg$/, '.webp');
  await sharp(src, { density: 300 }).resize(176, 176, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 86 }).toFile(dst);
  out.push([f, fs.statSync(src).size, path.basename(dst), fs.statSync(dst).size]);
}

for (const [a, as, b, bs] of out) console.log(`${a} ${(as / 1024).toFixed(0)} KB -> ${b} ${(bs / 1024).toFixed(0)} KB`);
