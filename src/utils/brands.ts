// Company logos from public/companies/<company>/, resolved at build time.
import fs from 'node:fs';
import path from 'node:path';
import { url, devices } from './site';

const DIR = path.join(process.cwd(), 'public', 'companies');
const IMAGE = /\.(svg|webp|avif|png|jpe?g)$/i;

export function brandSlug(name: string) {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function folderLogo(slug: string) {
  try {
    const files = fs.readdirSync(path.join(DIR, slug)).filter((f) => IMAGE.test(f) && !/-dark\./i.test(f));
    const file = files.find((f) => f.startsWith(`${slug}-logo.`)) ?? files.sort()[0];
    return file ? `companies/${slug}/${file}` : null;
  } catch {
    return null;
  }
}

export function brandLogo(name: string) {
  const slug = brandSlug(name);
  if (!slug) return null;
  const set = devices.find((d: any) => d.logo && brandSlug(d.manufacturer) === slug)?.logo;
  const file = set ?? folderLogo(slug);
  return file ? url(file) : null;
}

function isDarkInk(file: string) {
  if (!file.endsWith('.svg')) return false;
  const svg = fs.readFileSync(path.join(process.cwd(), 'public', file), 'utf8');
  if (/<image|Gradient/.test(svg)) return false;
  const colors = [...svg.matchAll(/(?:fill|stroke|stop-color)\s*[:=]\s*["']?\s*(#[0-9a-f]{3,8}|rgb\([^)]*\)|[a-z]+)/gi)]
    .map((m) => m[1].toLowerCase())
    .filter((c) => !['none', 'currentcolor', 'inherit', 'evenodd', 'nonzero'].includes(c));
  return colors.every((c) => {
    if (c === 'black') return true;
    if (!c.startsWith('#')) return false;
    const h = c.length < 6 ? [...c.slice(1, 4)].map((x) => x + x).join('') : c.slice(1, 7);
    return [0, 2, 4].every((i) => parseInt(h.slice(i, i + 2), 16) < 80);
  });
}

export function brandTheme(name: string) {
  const src = brandLogo(name);
  if (!src) return { dark: null, invert: false };
  const file = src.slice(url('').length);
  const folder = path.posix.dirname(file);
  const dark = fs.readdirSync(path.join(process.cwd(), 'public', folder)).find((f) => /-logo-dark\./i.test(f) && IMAGE.test(f));
  return { dark: dark ? url(`${folder}/${dark}`) : null, invert: !dark && isDarkInk(file) };
}
